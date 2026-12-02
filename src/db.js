const mongoose = require('mongoose');

/** Conecta a MongoDB usando la URI del archivo .env (local o Atlas). */
async function conectar() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('Falta MONGODB_URI en el archivo .env');
  await mongoose.connect(uri);
  console.log(`MongoDB conectado: ${mongoose.connection.name}`);
}

module.exports = { conectar };
