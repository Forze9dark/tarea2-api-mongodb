const { Router } = require('express');

/**
 * Crea las 5 rutas CRUD para un modelo de Mongoose:
 *   GET /        listar (con filtros opcionales)
 *   GET /:id     obtener uno
 *   POST /       crear
 *   PUT /:id     actualizar
 *   DELETE /:id  eliminar
 * `filtros(req)` arma el filtro y el orden de la búsqueda a partir de la query.
 */
function crud(Modelo, nombre, filtros = () => ({ filtro: {}, orden: { createdAt: -1 } })) {
  const router = Router();
  const noExiste = (res) => res.status(404).json({ error: `${nombre} no encontrado` });

  router.get('/', async (req, res, next) => {
    try {
      const { filtro, orden } = filtros(req);
      res.json(await Modelo.find(filtro).sort(orden));
    } catch (e) { next(e); }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const doc = await Modelo.findById(req.params.id);
      return doc ? res.json(doc) : noExiste(res);
    } catch (e) { next(e); }
  });

  router.post('/', async (req, res, next) => {
    try { res.status(201).json(await Modelo.create(req.body)); } catch (e) { next(e); }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const doc = await Modelo.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after', runValidators: true });
      return doc ? res.json(doc) : noExiste(res);
    } catch (e) { next(e); }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const doc = await Modelo.findByIdAndDelete(req.params.id);
      return doc ? res.json({ mensaje: `${nombre} eliminado` }) : noExiste(res);
    } catch (e) { next(e); }
  });

  return router;
}

module.exports = crud;
