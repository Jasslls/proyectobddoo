// src/routes/pets.js
import { Router } from 'express';
import {
  getMyPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
} from '../controllers/petController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.route('/').get(getMyPets).post(createPet);

router.route('/:id').get(getPetById).put(updatePet).delete(deletePet);

export default router;
