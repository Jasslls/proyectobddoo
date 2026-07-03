// src/routes/posts.js
import { Router } from 'express';
import { getFeed, createPost, toggleLike, deletePost } from '../controllers/postController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.route('/').get(getFeed).post(createPost);
router.route('/:id').delete(deletePost);
router.post('/:id/like', toggleLike);

export default router;
