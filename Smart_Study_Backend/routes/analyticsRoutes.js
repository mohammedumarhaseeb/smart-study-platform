import express from 'express';
import { getAdvancedAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/advanced', protect, getAdvancedAnalytics);

export default router;
