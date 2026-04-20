import express from 'express';
import { getAcademicGrowthTracking } from '../controllers/historyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/growth', protect, getAcademicGrowthTracking);

export default router;
