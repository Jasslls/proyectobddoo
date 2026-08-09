// src/middleware/errorHandler.js
// Middleware centralizado de manejo de errores.
// Intercepta todos los errores lanzados con next(error) en controladores.

import env from '../config/env.js';

/**
 * Normaliza errores de Mongoose a respuestas HTTP legibles.
 */
const normalizeMongooseError = (err) => {
  // Error de campo duplicado (código 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const fieldLabels = { username: 'nombre de usuario', email: 'email' };
    const label = fieldLabels[field] || field;
    return { status: 409, message: `El ${label} ya está registrado.` };
  }

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return { status: 400, message: messages.join('. ') };
  }

  // ID de MongoDB inválido
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return { status: 400, message: 'ID de recurso inválido.' };
  }

  return null;
};

/**
 * Middleware de error global de Express (4 parámetros: err, req, res, next).
 */
const errorHandler = (err, req, res, next) => {
  const mongoError = normalizeMongooseError(err);
  if (mongoError) {
    return res.status(mongoError.status).json({
      success: false,
      message: mongoError.message,
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Error interno del servidor.';

  // En desarrollo, incluye el stack trace
  const response = {
    success: false,
    message,
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  console.error(`[ERROR ${statusCode}] ${req.method} ${req.url}:`, err.message);
  res.status(statusCode).json(response);
};

/**
 * Helper: crea un error HTTP con código de estado.
 */
const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export { errorHandler, createError };
