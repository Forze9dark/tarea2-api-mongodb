const { Schema, model } = require('mongoose');

// Cada línea guarda el nombre y el precio del plato al momento de pedir:
// si después cambia el precio del menú, el pedido viejo no se altera.
const itemSchema = new Schema(
  {
    plato: { type: Schema.Types.ObjectId, ref: 'Plato', required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 },
    cantidad: { type: Number, required: true, min: [1, 'La cantidad mínima es 1'] },
  },
  { _id: false }
);

const pedidoSchema = new Schema(
  {
    cliente: { type: Schema.Types.ObjectId, ref: 'Cliente', required: [true, 'El cliente es obligatorio'] },
    items: {
      type: [itemSchema],
      validate: { validator: (v) => v.length > 0, message: 'El pedido debe tener al menos un plato' },
    },
    estado: { type: String, enum: ['pendiente', 'entregado', 'cancelado'], default: 'pendiente' },
    total: { type: Number, required: true, min: 0 }, // lo calcula la API, no el cliente
  },
  { timestamps: true, versionKey: false }
);

// ÍNDICE 3 (compuesto): los reportes y el listado filtran por estado y ordenan por fecha
// (los pedidos entregados, del más reciente al más antiguo).
pedidoSchema.index({ estado: 1, createdAt: -1 });

module.exports = model('Pedido', pedidoSchema);
