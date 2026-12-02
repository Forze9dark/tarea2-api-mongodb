const { Router } = require('express');
const Pedido = require('../models/Pedido');
const Plato = require('../models/Plato');

const router = Router();
const ENTREGADOS = { $match: { estado: 'entregado' } };

// AGREGACIÓN 1 · GET /api/reportes/platos-mas-vendidos
// Separa los items de cada pedido ($unwind), los agrupa por plato y suma unidades e ingresos.
router.get('/platos-mas-vendidos', async (req, res, next) => {
  try {
    res.json(await Pedido.aggregate([
      ENTREGADOS,
      { $unwind: '$items' },
      { $group: {
        _id: '$items.plato',
        plato: { $first: '$items.nombre' },
        unidades: { $sum: '$items.cantidad' },
        ingresos: { $sum: { $multiply: ['$items.precio', '$items.cantidad'] } },
      } },
      { $sort: { unidades: -1 } },
      { $limit: Number(req.query.limite) || 5 },
      { $project: { _id: 0, plato: 1, unidades: 1, ingresos: 1 } },
    ]));
  } catch (e) { next(e); }
});

// AGREGACIÓN 2 · GET /api/reportes/ventas-por-categoria
// Une cada item con su plato ($lookup) para saber la categoría y agrupa los ingresos por ella.
router.get('/ventas-por-categoria', async (req, res, next) => {
  try {
    res.json(await Pedido.aggregate([
      ENTREGADOS,
      { $unwind: '$items' },
      { $lookup: { from: 'platos', localField: 'items.plato', foreignField: '_id', as: 'plato' } },
      { $unwind: '$plato' },
      { $group: {
        _id: '$plato.categoria',
        unidades: { $sum: '$items.cantidad' },
        ingresos: { $sum: { $multiply: ['$items.precio', '$items.cantidad'] } },
      } },
      { $sort: { ingresos: -1 } },
      { $project: { _id: 0, categoria: '$_id', unidades: 1, ingresos: 1 } },
    ]));
  } catch (e) { next(e); }
});

// AGREGACIÓN 3 · GET /api/reportes/mejores-clientes
// Agrupa los pedidos por cliente, calcula gasto total y ticket promedio, y trae el nombre con $lookup.
router.get('/mejores-clientes', async (req, res, next) => {
  try {
    res.json(await Pedido.aggregate([
      ENTREGADOS,
      { $group: { _id: '$cliente', pedidos: { $sum: 1 }, gastado: { $sum: '$total' }, promedio: { $avg: '$total' } } },
      { $sort: { gastado: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'clientes', localField: '_id', foreignField: '_id', as: 'cliente' } },
      { $unwind: '$cliente' },
      { $project: { _id: 0, cliente: '$cliente.nombre', pedidos: 1, gastado: 1, promedio: { $round: ['$promedio', 2] } } },
    ]));
  } catch (e) { next(e); }
});

// JUSTIFICACIÓN DEL ÍNDICE · GET /api/reportes/indice
// Ejecuta la consulta "platos de una categoría ordenados por precio" con explain():
// con el índice { categoria: 1, precio: 1 } MongoDB usa IXSCAN y solo revisa los documentos
// de esa categoría; sin él (hint $natural) hace COLLSCAN y revisa toda la colección.
router.get('/indice', async (req, res, next) => {
  try {
    const filtro = { categoria: req.query.categoria || 'principal' };
    const plan = async (hint) => {
      const exp = await Plato.find(filtro).sort({ precio: 1 }).hint(hint).explain('executionStats');
      const etapas = [];
      for (let s = exp.queryPlanner.winningPlan; s; s = s.inputStage) etapas.push(s.stage);
      const st = exp.executionStats;
      return { etapas, documentosRevisados: st.totalDocsExamined, resultados: st.nReturned };
    };
    res.json({
      consulta: `db.platos.find(${JSON.stringify(filtro)}).sort({ precio: 1 })`,
      totalPlatos: await Plato.countDocuments(),
      conIndice: await plan({ categoria: 1, precio: 1 }),
      sinIndice: await plan({ $natural: 1 }),
    });
  } catch (e) { next(e); }
});

module.exports = router;
