// src/controllers/userController.js
// Controlador de perfiles de usuario: ver perfil público y actualizar el propio.

import User from '../models/User.js';
import Post from '../models/Post.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * @desc    Obtener perfil público de un usuario (con sus posts)
 * @route   GET /api/users/:id
 * @access  Private
 */
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('pets');

    if (!user) {
      return next(createError('Usuario no encontrado.', 404));
    }

    // Obtener los últimos 20 posts del usuario
    const posts = await Post.find({ author: req.params.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('pet', 'name species avatar speciesEmoji')
      .lean({ virtuals: true });

    const enrichedPosts = posts.map((post) => ({
      ...post,
      isLikedByMe: post.likes.some((id) => id.toString() === req.user._id.toString()),
      likesCount: post.likes.length,
    }));

    res.status(200).json({
      success: true,
      data: {
        user,
        posts: enrichedPosts,
        postCount: enrichedPosts.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar perfil del usuario autenticado
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['username', 'bio', 'avatar'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // No permitir cambio de email/contraseña por esta ruta
    if (req.body.email || req.body.password) {
      return next(createError('No puedes cambiar el email o contraseña por esta ruta.', 400));
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true, select: '-password' }
    ).populate('pets');

    res.status(200).json({
      success: true,
      message: 'Perfil actualizado exitosamente.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export { getUserProfile, updateProfile };
