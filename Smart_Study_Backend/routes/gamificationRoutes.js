import express from 'express';
import { getGoals, createGoal, getBadges, checkAndAwardBadges } from '../controllers/gamificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/goals', protect, getGoals);
router.post('/goals', protect, createGoal);
router.get('/badges', protect, getBadges);
router.post('/check-badges', protect, checkAndAwardBadges);

export default router;
