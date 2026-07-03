// src/middleware/auth.js
// Middleware de autenticación JWT.
// Principio de Responsabilidad Única: solo verifica el token y adjunta el usuario al request.

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import env from '../config/env.js';

/**
 * Middleware: protege rutas privadas verificando el JWT Bearer token.
 * Adjunta el usuario autenticado a `req.user` si el token es válido.
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Extraer token del header Authorization (formato: "Bearer <token>")
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Acceso denegado. Token no proporcionado.',
      });
    }

    // Verificar y decodificar el token
    const decoded = jwt.verify(token, env.JWT_SECRET);

    // Buscar el usuario en DB (verifica que siga existiendo)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'El usuario asociado al token ya no existe.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Token inválido.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'El token ha expirado.' });
    }
    next(error);
  }
};

/**
 * Helper: genera un JWT firmado con el ID del usuario.
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

export { protect, generateToken };
