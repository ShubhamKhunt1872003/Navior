import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  addFavorite,
  removeFavorite,
} from '../controllers/favoriteController.js';

const router = express.Router();

router.post('/', protect, addFavorite);
router.delete('/:placeId', protect, removeFavorite);


export default router;