import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import {
  getUserConnections,
  getPotentialConnections,
  sendConnectionRequest,
  respondToConnectionRequest,
  getPendingRequests,
  removeConnection
} from '../controllers/connectionsController';

const router = Router();

router.get('/', authMiddleware, getUserConnections);
router.get('/potential', authMiddleware, getPotentialConnections);
router.get('/pending', authMiddleware, getPendingRequests);
router.post('/request', authMiddleware, sendConnectionRequest);
router.post('/respond', authMiddleware, respondToConnectionRequest);
router.delete('/remove/:connectionId', authMiddleware, removeConnection);

export default router;