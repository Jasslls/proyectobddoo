// src/controllers/postController.js
// Controlador de publicaciones: feed global, creación, eliminación y likes.

import Post from '../models/Post.js';
import Pet from '../models/Pet.js';
import { createError } from '../middleware/errorHandler.js';

const POSTS_PER_PAGE = 15;

/**
 * @desc    Feed global — publicaciones en orden cronológico inverso (paginado)
 * @route   GET /api/posts?page=1
 * @access  Private
 */
const getFeed = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const skip = (page - 1) * POSTS_PER_PAGE;

    const [posts, total] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(POSTS_PER_PAGE)
        .populate('author', 'username avatar')
        .populate('pet', 'name species avatar speciesEmoji')
        .lean({ virtuals: true }),
      Post.countDocuments(),
    ]);

    // Enriquecer cada post con si el usuario actual lo likeó
    const enrichedPosts = posts.map((post) => ({
      ...post,
      isLikedByMe: post.likes.some((id) => id.toString() === req.user._id.toString()),
      likesCount: post.likes.length,
    }));

    res.status(200).json({
      success: true,
      data: {
        posts: enrichedPosts,
        pagination: {
          page,
          totalPages: Math.ceil(total / POSTS_PER_PAGE),
          totalPosts: total,
          hasNext: page * POSTS_PER_PAGE < total,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Helper to resolve Pinterest Pin links to actual image URLs
async function resolvePinterestImageUrl(url) {
  try {
    if (!url || (!url.includes('pinterest.') && !url.includes('pin.it'))) return url;
    let finalUrl = url;
    if (url.includes('pin.it')) {
      const res = await fetch(url, { redirect: 'follow' });
      finalUrl = res.url;
    }
    const oembedUrl = `https://www.pinterest.com/oembed.json?url=${encodeURIComponent(finalUrl)}`;
    const oembedRes = await fetch(oembedUrl);
    if (oembedRes.ok) {
      const data = await oembedRes.json();
      if (data && data.thumbnail_url) {
        return data.thumbnail_url.replace(/\/236x\/|\/400x\/|\/736x\//, '/originals/');
      }
    }
    return url;
  } catch (error) {
    console.error('Error resolviendo imagen de Pinterest:', error);
    return url;
  }
}

/**
 * @desc    Crear nuevo post
 * @route   POST /api/posts
 * @access  Private
 */
const createPost = async (req, res, next) => {
  try {
    const { content, imageUrl, petId } = req.body;

    if (!content?.trim()) {
      return next(createError('El contenido del post no puede estar vacío.', 400));
    }

    // Si se especifica una mascota, verificar que pertenezca al usuario
    if (petId) {
      const pet = await Pet.findOne({ _id: petId, owner: req.user._id });
      if (!pet) {
        return next(createError('Mascota no encontrada o no te pertenece.', 404));
      }
    }

    let finalImageUrl = imageUrl?.trim() || null;
    if (finalImageUrl) {
      finalImageUrl = await resolvePinterestImageUrl(finalImageUrl);
    }

    const post = await Post.create({
      author: req.user._id,
      pet: petId || null,
      content: content.trim(),
      imageUrl: finalImageUrl,
    });

    // Poblar para la respuesta inmediata
    await post.populate([
      { path: 'author', select: 'username avatar' },
      { path: 'pet', select: 'name species avatar speciesEmoji' },
    ]);

    const postObj = post.toObject({ virtuals: true });

    res.status(201).json({
      success: true,
      message: '¡Publicación creada! 🐾',
      data: {
        post: {
          ...postObj,
          isLikedByMe: false,
          likesCount: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Dar o quitar like a un post (toggle)
 * @route   POST /api/posts/:id/like
 * @access  Private
 */
const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return next(createError('Publicación no encontrada.', 404));
    }

    const userId = req.user._id;
    const alreadyLiked = post.isLikedBy(userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId.toString());
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.status(200).json({
      success: true,
      data: {
        liked: !alreadyLiked,
        likesCount: post.likes.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar post propio
 * @route   DELETE /api/posts/:id
 * @access  Private (solo el autor)
 */
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return next(createError('Publicación no encontrada.', 404));
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return next(createError('No tienes permiso para eliminar esta publicación.', 403));
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Publicación eliminada.',
    });
  } catch (error) {
    next(error);
  }
};

export { getFeed, createPost, toggleLike, deletePost };
