// src/server.js
// Punto de entrada: conecta a DB y levanta el servidor HTTP.

import connectDB from './config/db.js';
import createApp from './app.js';
import env from './config/env.js';

const startServer = async () => {
  // 1. Conectar a MongoDB primero
  await connectDB();

  // 2. Crear la aplicación Express
  const app = createApp();

  // 3. Levantar servidor HTTP
  const server = app.listen(env.PORT, () => {
    console.log('\n🐾 ============================');
    console.log(`   PawSocial API corriendo`);
    console.log(`   Puerto  : ${env.PORT}`);
    console.log(`   Entorno : ${env.NODE_ENV}`);
    console.log(`   URL     : http://localhost:${env.PORT}/api`);
    console.log('🐾 ============================\n');
  });

  // ─── Graceful shutdown ──────────────────────────────────
  const shutdown = (signal) => {
    console.log(`\n⚠️  Señal ${signal} recibida. Cerrando servidor...`);
    server.close(() => {
      console.log('✅ Servidor cerrado correctamente.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Manejo de errores no capturados
  process.on('unhandledRejection', (reason) => {
    console.error('❌ Unhandled Promise Rejection:', reason);
    server.close(() => process.exit(1));
  });
};

startServer();
