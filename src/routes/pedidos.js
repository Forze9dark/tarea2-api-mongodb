const { Router } = require('express');
const Pedido = require('../models/Pedido');
const Plato = require('../models/Plato');
const Cliente = require('../models/Cliente');

const router = Router();

/** Arma las líneas del pedido con el precio real de cada plato y calcula el total. */
async function armarItems(items = []) {
  if (!Array.isArray(items) || !items.length) {
    const e = new Error('El pedido debe tener al menos un plato'); e.status = 400; throw e;
  }
  const platos = await Plato.find({ _id: { $in: items.map((i) => i.plato) } });
  const mapa = new Map(platos.map((p) => [p.id, p]));
  const lineas = items.map(({ plato, cantidad }) => {
    const p = mapa.get(String(plato));
    if (!p) { const e = new Error(`El plato ${plato} no existe`); e.status = 400; throw e; }
    if (!p.disponible) { const e = new Error(`"${p.nombre}" no está disponible`); e.status = 400; throw e; }
    return { plato: p._id, nombre: p.nombre, precio: p.precio, cantidad: Number(cantidad) || 1 };
  });
  return { items: lineas, total: lineas.reduce((s, i) => s + i.precio * i.cantidad, 0) };
}

// GET /api/pedidos?estado=entregado&cliente=<id>
router.get('/', async (req, res, next) => {
  try {
    const filtro = {};
    if (req.query.estado) filtro.estado = req.query.estado;
    if (req.query.cliente) filtro.cliente = req.query.cliente;
    res.json(await Pedido.find(filtro).populate('cliente', 'nombre email').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const pedido = await Pedido.findById(req.params.id).populate('cliente', 'nombre email');
    return pedido ? res.json(pedido) : res.status(404).json({ error: 'Pedido no encontrado' });
  } catch (e) { next(e); }
});

// POST /api/pedidos  { cliente, items: [{ plato, cantidad }] }
router.post('/', async (req, res, next) => {
  try {
    if (!(await Cliente.exists({ _id: req.body.cliente }))) return res.status(400).json({ error: 'El cliente no existe' });
    const { items, total } = await armarItems(req.body.items);
    res.status(201).json(await Pedido.create({ cliente: req.body.cliente, items, total }));
  } catch (e) { next(e); }
});

// PUT /api/pedidos/:id  { estado } y/o { items }  (si cambian los items, se recalcula el total)
router.put('/:id', async (req, res, next) => {
  try {
    const pedido = await Pedido.findById(req.params.id);
    if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
    if (req.body.items) Object.assign(pedido, await armarItems(req.body.items));
    if (req.body.estado) pedido.estado = req.body.estado;
    await pedido.save();
    res.json(pedido);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const pedido = await Pedido.findByIdAndDelete(req.params.id);
    return pedido ? res.json({ mensaje: 'Pedido eliminado' }) : res.status(404).json({ error: 'Pedido no encontrado' });
  } catch (e) { next(e); }
});

module.exports = router;
