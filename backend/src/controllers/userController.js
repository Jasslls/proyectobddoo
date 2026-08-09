// src/controllers/userController.js
// Controlador de perfiles de usuario: ver perfil público y actualizar el propio.

import User from '../models/User.js';
import { generateUserReport } from '../reports/generateUserReport.js';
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

/**
 * @desc    Generar y descargar el reporte Word (.docx) del usuario autenticado
 * @route   GET /api/users/profile/report
 * @access  Private
 */
const getUserReport = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('pets');

    if (!user) {
      return next(createError('Usuario no encontrado.', 404));
    }

    // 1. Obtener todas las publicaciones del usuario (ordenadas por fecha descendente)
    const posts = await Post.find({ author: user._id }).sort({ createdAt: -1 });

    const totalPostsCount = posts.length;

    // 2. Calcular los likes totales acumulados entre todas sus publicaciones
    const totalLikesCount = posts.reduce((sum, post) => sum + (post.likes?.length || 0), 0);

    // 3. Preparar los datos del historial de publicaciones para el reporte
    const postsHistory = posts.map((post) => ({
      content: post.content,
      likesCount: post.likes?.length || 0,
      hasImage: !!post.imageUrl,
    }));

    // 4. Obtener datos de mascotas con su postCount respectivo a través de consulta
    const petsData = await Promise.all(
      user.pets.map(async (pet) => {
        const petObj = pet.toObject({ virtuals: true });
        petObj.postCount = await Post.countDocuments({ pet: pet._id });
        return petObj;
      })
    );

    // 5. Generar el reporte Word pasándole los contadores expandidos y el historial de posts
    const reportBuffer = await generateUserReport(
      user,
      petsData,
      totalPostsCount,
      totalLikesCount,
      postsHistory
    );

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="reporte-${user.username}.docx"`
    );

    res.send(reportBuffer);
  } catch (error) {
    next(error);
  }
};

export { getUserProfile, updateProfile, getUserReport };
