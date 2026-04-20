import express from 'express';
import { getStudyVsMarksCorrelation } from '../controllers/correlationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/study-vs-marks', protect, getStudyVsMarksCorrelation);

export default router;
