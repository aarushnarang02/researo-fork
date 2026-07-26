import { Router } from 'express';
import { getUserAnalysis, getUserLeague } from '../controllers/analysisController';

const router = Router();

router.get('/score/:userId/:userRole', getUserAnalysis);
router.get('/league/:userId/:userRole', getUserLeague);

export default router;
