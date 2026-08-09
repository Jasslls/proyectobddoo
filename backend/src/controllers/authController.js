// src/controllers/authController.js
// Controlador de autenticación: registro, login y perfil propio.
// Solo coordina: delega lógica a modelos y genera respuestas HTTP.

import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * @desc    Registrar nuevo usuario
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { username, email, password, bio } = req.body;

    // Crear usuario (el pre-save middleware hashea la contraseña)
    const user = await User.create({ username, email, password, bio });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: '¡Cuenta creada exitosamente! Bienvenido a PawSocial 🐾',
      data: {
        token,
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          bio: user.bio,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Iniciar sesión
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createError('Email y contraseña son requeridos.', 400));
    }

    // Incluir password explícitamente (select: false en el schema)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(createError('Credenciales inválidas.', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(createError('Credenciales inválidas.', 401));
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: `¡Bienvenido de vuelta, ${user.username}! 🐾`,
      data: {
        token,
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          bio: user.bio,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener perfil del usuario autenticado
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    // req.user fue adjuntado por el middleware protect
    const user = await User.findById(req.user._id).populate('pets');

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export { register, login, getMe };
