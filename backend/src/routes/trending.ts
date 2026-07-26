import express from 'express';
import { getTrendingTopics, getTrendingCategoryDetails } from '../controllers/trendingController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();

// Get trending topics (projects + discussions)
router.get('/topics', authMiddleware, getTrendingTopics);

// Get detailed trending information for a specific category
router.get('/category', authMiddleware, getTrendingCategoryDetails);

export default router;