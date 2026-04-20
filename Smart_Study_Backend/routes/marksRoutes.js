import express from 'express';
import { logAcademicMarks, getAcademicMarks } from '../controllers/marksController.js';
import { protect, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, studentOnly, logAcademicMarks)
    .get(protect, getAcademicMarks);

export default router;
