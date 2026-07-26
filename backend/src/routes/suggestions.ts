import express from 'express';
import { getSuggestedConnections, connectWithUser } from '../controllers/suggestionsController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = express.Router();

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ message: 'Suggestions API is working', timestamp: new Date() });
});

// Get intelligent user suggestions
router.get('/connections', authMiddleware, getSuggestedConnections);

// Connect with a suggested user
router.post('/connect', authMiddleware, connectWithUser);

export default router;