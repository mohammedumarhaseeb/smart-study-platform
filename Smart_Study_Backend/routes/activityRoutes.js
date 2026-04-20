import express from 'express';
import { getActivitySummary } from '../controllers/activityController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:studentId', protect, getActivitySummary);

export default router;
