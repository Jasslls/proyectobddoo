// src/models/Post.js
// Documento MongoDB que representa una publicación hecha por una mascota.
// Un post pertenece a un usuario (author) y opcionalmente asocia una mascota (pet).

import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El post debe tener un autor'],
      index: true,
    },
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      default: null, // Puede ser un post del dueño sin mascota específica
    },
    content: {
      type: String,
      required: [true, 'El contenido del post es requerido'],
      trim: true,
      minlength: [1, 'El post no puede estar vacío'],
      maxlength: [500, 'El post no puede exceder 500 caracteres'],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: null,
      // Validación de URL básica
      validate: {
        validator: function (v) {
          if (!v) return true; // campo opcional
          return /^https?:\/\/.+/.test(v);
        },
        message: 'La URL de imagen debe ser una URL válida (http/https)',
      },
    },
    // Array de IDs de usuarios que dieron like
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Índice compuesto para feed cronológico ───────────────
postSchema.index({ createdAt: -1 });

// ─── Virtual: cantidad de likes ──────────────────────────
postSchema.virtual('likesCount').get(function () {
  return this.likes?.length ?? 0;
});

// ─── Método: verificar si un usuario dio like ────────────
postSchema.methods.isLikedBy = function (userId) {
  return this.likes.some((id) => id.toString() === userId.toString());
};

// ─── Middleware: limpiar posts al eliminar mascota ────────
// (cascade delete vía hook de Post, no de Pet, para mantener SOLID)
postSchema.statics.deleteByPet = async function (petId) {
  return this.deleteMany({ pet: petId });
};

const Post = mongoose.model('Post', postSchema);

export default Post;
