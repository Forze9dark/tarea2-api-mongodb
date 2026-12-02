const { Schema, model } = require('mongoose');

const clienteSchema = new Schema(
  {
    nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    email: {
      type: String, required: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email no válido'],
    },
    telefono: { type: String, trim: true },
    ciudad: { type: String, trim: true },
  },
  { timestamps: true, versionKey: false }
);

// ÍNDICE 1 (único): no puede haber dos clientes con el mismo email,
// y además acelera la búsqueda de un cliente por su email.
clienteSchema.index({ email: 1 }, { unique: true });

module.exports = model('Cliente', clienteSchema);
