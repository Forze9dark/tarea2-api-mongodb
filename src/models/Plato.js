const { Schema, model } = require('mongoose');

const platoSchema = new Schema(
  {
    nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    categoria: {
      type: String,
      required: true,
      enum: { values: ['entrada', 'principal', 'postre', 'bebida'], message: 'Categoría no válida: {VALUE}' },
    },
    precio: { type: Number, required: true, min: [0, 'El precio no puede ser negativo'] },
    disponible: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

// ÍNDICE 2 (compuesto): la consulta más común del menú es "platos de una categoría
// ordenados por precio" (GET /api/platos?categoria=principal). Con este índice MongoDB
// encuentra los platos y los devuelve ya ordenados, sin recorrer toda la colección.
platoSchema.index({ categoria: 1, precio: 1 });

module.exports = model('Plato', platoSchema);
