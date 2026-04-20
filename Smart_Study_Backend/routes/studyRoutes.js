import express from 'express';
import { logStudySession, getStudySessions, getStudyAnalytics } from '../controllers/studyController.js';
import { protect, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/session', protect, studentOnly, logStudySession);
router.get('/sessions', protect, getStudySessions);
router.get('/analytics', protect, studentOnly, getStudyAnalytics);

export default router;
