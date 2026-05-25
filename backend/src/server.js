import app from './app.js';
import { PORT } from './config/env.js';
import prisma from './config/prisma.js';

async function main() {
  try {
    await prisma.$connect();
    console.log('✓ Conectado a MySQL');
    app.listen(PORT, () => {
      console.log(`✓ Backend en http://localhost:${PORT}`);
      console.log(`  Health: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('✗ Error de conexión a base de datos:', err.message);
    process.exit(1);
  }
}

main();
