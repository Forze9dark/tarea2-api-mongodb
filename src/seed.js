// Carga datos de ejemplo: borra las colecciones y las vuelve a llenar
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const { conectar } = require('./db');
const Cliente = require('./models/Cliente');
const Plato = require('./models/Plato');
const Pedido = require('./models/Pedido');

const clientes = [
  { nombre: 'Ana Rodríguez', email: 'ana@example.com', telefono: '809-555-0101', ciudad: 'Santo Domingo' },
  { nombre: 'Luis Peña', email: 'luis@example.com', telefono: '829-555-0102', ciudad: 'Santo Domingo' },
  { nombre: 'María Jiménez', email: 'maria@example.com', telefono: '849-555-0103', ciudad: 'Santiago' },
  { nombre: 'José Martínez', email: 'jose@example.com', ciudad: 'La Romana' },
  { nombre: 'Carmen Báez', email: 'carmen@example.com', telefono: '809-555-0105', ciudad: 'Santiago' },
  { nombre: 'Pedro Almonte', email: 'pedro@example.com', telefono: '829-555-0106', ciudad: 'Puerto Plata' },
];

const platos = [
  { nombre: 'Tostones', categoria: 'entrada', precio: 180 },
  { nombre: 'Yaniqueques', categoria: 'entrada', precio: 150 },
  { nombre: 'Quipes de res', categoria: 'entrada', precio: 175 },
  { nombre: 'Mangú con los tres golpes', categoria: 'principal', precio: 350 },
  { nombre: 'La bandera dominicana', categoria: 'principal', precio: 425 },
  { nombre: 'Sancocho dominicano', categoria: 'principal', precio: 495 },
  { nombre: 'Mofongo de chicharrón', categoria: 'principal', precio: 450 },
  { nombre: 'Chicharrón de pollo', categoria: 'principal', precio: 395 },
  { nombre: 'Pescado frito con tostones', categoria: 'principal', precio: 650, disponible: false },
  { nombre: 'Habichuelas con dulce', categoria: 'postre', precio: 220 },
  { nombre: 'Flan de leche', categoria: 'postre', precio: 210 },
  { nombre: 'Majarete', categoria: 'postre', precio: 190 },
  { nombre: 'Morir soñando', categoria: 'bebida', precio: 175 },
  { nombre: 'Jugo de chinola', categoria: 'bebida', precio: 150 },
  { nombre: 'Café dominicano', categoria: 'bebida', precio: 75 },
];

// Pedidos: [índice del cliente, estado, [[índice del plato, cantidad], ...]]
const pedidos = [
  [0, 'entregado', [[4, 2], [12, 2]]], [2, 'entregado', [[5, 3]]], [1, 'entregado', [[0, 2], [1, 1]]],
  [5, 'entregado', [[6, 2], [9, 2]]], [3, 'cancelado', [[7, 1]]], [0, 'entregado', [[3, 4], [12, 4]]],
  [4, 'entregado', [[10, 1], [14, 2]]], [1, 'entregado', [[4, 1], [0, 1], [13, 2]]], [2, 'entregado', [[5, 2], [9, 3]]],
  [5, 'entregado', [[7, 2], [13, 2]]], [0, 'pendiente', [[3, 1], [1, 2]]], [4, 'pendiente', [[6, 1], [11, 1]]],
];

(async () => {
  try {
    await conectar();
    await Promise.all([Cliente.deleteMany(), Plato.deleteMany(), Pedido.deleteMany()]);
    const cs = await Cliente.insertMany(clientes);
    const ps = await Plato.insertMany(platos);
    const docs = pedidos.map(([c, estado, items]) => {
      const lineas = items.map(([p, cantidad]) => ({ plato: ps[p]._id, nombre: ps[p].nombre, precio: ps[p].precio, cantidad }));
      return { cliente: cs[c]._id, estado, items: lineas, total: lineas.reduce((s, i) => s + i.precio * i.cantidad, 0) };
    });
    await Pedido.insertMany(docs);
    await Promise.all([Cliente.syncIndexes(), Plato.syncIndexes(), Pedido.syncIndexes()]);
    console.log(`Datos cargados: ${cs.length} clientes, ${ps.length} platos, ${docs.length} pedidos`);
  } catch (e) {
    console.error('Error en seed:', e.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
