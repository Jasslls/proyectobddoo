// src/app.js
// Factory de la aplicación Express.
// Separado del server.js para facilitar testing y modularidad.

import express from 'express';
import cors from 'cors';
import env from './config/env.js';

// Importar rutas
import authRoutes from './routes/auth.js';
import petRoutes from './routes/pets.js';
import postRoutes from './routes/posts.js';
import userRoutes from './routes/users.js';

// Importar middleware
import { errorHandler } from './middleware/errorHandler.js';

const createApp = () => {
  const app = express();

  // ─── Middleware globales ────────────────────────────────
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // ─── Health check ───────────────────────────────────────
  app.get('/api/health', (req, res) => {
    res.status(200).json({
      success: true,
      message: '🐾 PawSocial API está funcionando',
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
    });
  });

  // ─── Rutas de la API ────────────────────────────────────
  app.use('/api/auth', authRoutes);
  app.use('/api/pets', petRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/users', userRoutes);

  // ─── Ruta no encontrada (404) ───────────────────────────
  app.use('*', (req, res) => {
    res.status(404).json({
      success: false,
      message: `Ruta ${req.method} ${req.originalUrl} no encontrada.`,
    });
  });

  // ─── Middleware de errores (siempre al final) ───────────
  app.use(errorHandler);

  return app;
};

export default createApp;
