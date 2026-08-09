// src/models/Pet.js
// Documento MongoDB que representa una mascota, siempre asociada a un dueño.

import mongoose from 'mongoose';

const SPECIES = ['perro', 'gato', 'conejo', 'pájaro', 'pez', 'reptil', 'otro'];

const petSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'La mascota debe tener un dueño'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'El nombre de la mascota es requerido'],
      trim: true,
      maxlength: [50, 'El nombre no puede exceder 50 caracteres'],
    },
    species: {
      type: String,
      required: [true, 'La especie es requerida'],
      enum: {
        values: SPECIES,
        message: `La especie debe ser una de: ${SPECIES.join(', ')}`,
      },
    },
    breed: {
      type: String,
      trim: true,
      maxlength: [60, 'La raza no puede exceder 60 caracteres'],
      default: 'Mixta / Sin especificar',
    },
    age: {
      type: Number,
      min: [0, 'La edad no puede ser negativa'],
      max: [100, 'La edad no puede exceder 100 años'],
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'La descripción no puede exceder 300 caracteres'],
      default: '',
    },
    avatar: {
      type: String,
      default: function () {
        return `https://api.dicebear.com/8.x/fun-emoji/svg?seed=${this.name}`;
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Virtual: posts de esta mascota ──────────────────────
petSchema.virtual('posts', {
  ref: 'Post',
  localField: '_id',
  foreignField: 'pet',
});

// ─── Virtual: emoji según especie ────────────────────────
petSchema.virtual('speciesEmoji').get(function () {
  const emojis = {
    perro: '🐕',
    gato: '🐈',
    conejo: '🐇',
    pájaro: '🦜',
    pez: '🐠',
    reptil: '🦎',
    otro: '🐾',
  };
  return emojis[this.species] || '🐾';
});

const Pet = mongoose.model('Pet', petSchema);

export default Pet;
