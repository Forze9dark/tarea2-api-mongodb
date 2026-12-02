const express = require('express');
const crud = require('./routes/crud');
const Cliente = require('./models/Cliente');
const Plato = require('./models/Plato');

const app = express();
app.use(express.json());

app.get('/', (req, res) => res.json({
  api: 'Restaurante · Tarea práctica 2',
  rutas: ['/api/clientes', '/api/platos', '/api/pedidos', '/api/reportes/platos-mas-vendidos',
    '/api/reportes/ventas-por-categoria', '/api/reportes/mejores-clientes', '/api/reportes/indice'],
}));

// GET /api/clientes?ciudad=Santiago
app.use('/api/clientes', crud(Cliente, 'Cliente', (req) => ({
  filtro: req.query.ciudad ? { ciudad: req.query.ciudad } : {},
  orden: { nombre: 1 },
})));

// GET /api/platos?categoria=principal  (usa el índice { categoria, precio })
app.use('/api/platos', crud(Plato, 'Plato', (req) => ({
  filtro: req.query.categoria ? { categoria: req.query.categoria } : {},
  orden: { precio: 1 },
})));

app.use('/api/pedidos', require('./routes/pedidos'));
app.use('/api/reportes', require('./routes/reportes'));

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejo de errores en un solo lugar
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: 'Datos inválidos', detalles: Object.values(err.errors).map((e) => e.message) });
  }
  if (err.name === 'CastError') return res.status(400).json({ error: `ID no válido: ${err.value}` });
  if (err.code === 11000) return res.status(409).json({ error: 'Ya existe un registro con ese email' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
