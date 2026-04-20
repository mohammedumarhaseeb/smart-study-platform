import express from 'express';
import {
    getStudentProgress,
    getModuleProgress,
    markVideoComplete,
    markDocumentComplete,
} from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// ── Existing route ──
router.get('/:studentId', protect, getStudentProgress);

// ── New step-tracking routes ──
router.get('/module/:moduleId', protect, getModuleProgress);
router.post('/video-complete', protect, markVideoComplete);
router.post('/document-complete', protect, markDocumentComplete);

export default router;
