require('dotenv').config({ quiet: true });
const app = require('./app');
const { conectar } = require('./db');

const PORT = process.env.PORT || 4000;

conectar()
  .then(() => app.listen(PORT, () => console.log(`API corriendo en http://localhost:${PORT}`)))
  .catch((e) => { console.error('No se pudo iniciar:', e.message); process.exit(1); });
