// src/controllers/petController.js
// CRUD completo de mascotas. Solo el dueño puede modificar/eliminar.

import Pet from '../models/Pet.js';
import Post from '../models/Post.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * @desc    Obtener todas las mascotas del usuario autenticado
 * @route   GET /api/pets
 * @access  Private
 */
const getMyPets = async (req, res, next) => {
  try {
    const pets = await Pet.find({ owner: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: pets.length,
      data: { pets },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener una mascota por ID (pública)
 * @route   GET /api/pets/:id
 * @access  Private
 */
const getPetById = async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id).populate('owner', 'username avatar');

    if (!pet) {
      return next(createError('Mascota no encontrada.', 404));
    }

    res.status(200).json({ success: true, data: { pet } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Crear nueva mascota
 * @route   POST /api/pets
 * @access  Private
 */
const createPet = async (req, res, next) => {
  try {
    const { name, species, breed, age, description, avatar } = req.body;

    const pet = await Pet.create({
      owner: req.user._id,
      name,
      species,
      breed,
      age,
      description,
      ...(avatar && { avatar }),
    });

    res.status(201).json({
      success: true,
      message: `¡${pet.name} ha sido registrado exitosamente! 🐾`,
      data: { pet },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar datos de una mascota
 * @route   PUT /api/pets/:id
 * @access  Private (solo el dueño)
 */
const updatePet = async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return next(createError('Mascota no encontrada.', 404));
    }

    // Verificar propiedad (Open/Closed Principle: extensible sin modificar el modelo)
    if (pet.owner.toString() !== req.user._id.toString()) {
      return next(createError('No tienes permiso para modificar esta mascota.', 403));
    }

    const allowedFields = ['name', 'species', 'breed', 'age', 'description', 'avatar'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        pet[field] = req.body[field];
      }
    });

    await pet.save();

    res.status(200).json({
      success: true,
      message: `Perfil de ${pet.name} actualizado.`,
      data: { pet },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar mascota y sus posts asociados
 * @route   DELETE /api/pets/:id
 * @access  Private (solo el dueño)
 */
const deletePet = async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return next(createError('Mascota no encontrada.', 404));
    }

    if (pet.owner.toString() !== req.user._id.toString()) {
      return next(createError('No tienes permiso para eliminar esta mascota.', 403));
    }

    // Cascade: eliminar posts asociados a esta mascota
    await Post.deleteByPet(pet._id);
    await pet.deleteOne();

    res.status(200).json({
      success: true,
      message: `${pet.name} ha sido eliminado del sistema.`,
    });
  } catch (error) {
    next(error);
  }
};

export { getMyPets, getPetById, createPet, updatePet, deletePet };
