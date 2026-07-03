// src/routes/users.js
import { Router } from 'express';
import { getUserProfile, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/:id', getUserProfile);
router.put('/profile', updateProfile);

export default router;
