// src/models/User.js
// Documento MongoDB que representa a un usuario de la plataforma.
// Incluye middleware de Mongoose para hashing de contraseña (pre-save).

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'El nombre de usuario es requerido'],
      unique: true,
      trim: true,
      minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres'],
      maxlength: [30, 'El nombre de usuario no puede exceder 30 caracteres'],
      match: [/^[a-zA-Z0-9_]+$/, 'El nombre de usuario solo puede contener letras, números y guiones bajos'],
    },
    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Por favor ingresa un email válido'],
    },
    password: {
      type: String,
      required: [true, 'La contraseña es requerida'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false, // No se incluye en queries por defecto (seguridad)
    },
    avatar: {
      type: String,
      default: function () {
        // Avatar por defecto basado en el username (DiceBear API)
        return `https://api.dicebear.com/8.x/adventurer/svg?seed=${this.username}`;
      },
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [200, 'La bio no puede exceder 200 caracteres'],
      default: '',
    },
  },
  {
    timestamps: true, // Agrega createdAt y updatedAt automáticamente
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Virtual: lista de mascotas del usuario ───────────────
userSchema.virtual('pets', {
  ref: 'Pet',
  localField: '_id',
  foreignField: 'owner',
});

// ─── Middleware pre-save: hashear contraseña ──────────────
// Solo ejecuta si la contraseña fue modificada (principio de eficiencia)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Método de instancia: comparar contraseña ────────────
// Encapsula la lógica de comparación dentro del modelo (OOP)
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ─── Método: serialización segura (sin password) ─────────
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;
