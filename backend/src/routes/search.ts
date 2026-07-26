import express from 'express';
import { globalSearch } from '../controllers/searchController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();

// Global search endpoint
router.get('/', authMiddleware, globalSearch);

export default router;