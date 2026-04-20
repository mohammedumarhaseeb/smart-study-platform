import express from 'express';
import { getClassroomDashboard } from '../controllers/classroomController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/dashboard', protect, getClassroomDashboard);

export default router;
