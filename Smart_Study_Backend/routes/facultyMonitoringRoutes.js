import express from 'express';
import { getStudentList, getStudentProgress, getStudentFullData } from '../controllers/facultyMonitoringController.js';
import { protect, facultyOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/students', protect, facultyOnly, getStudentList);
router.get('/student-progress/:studentId', protect, facultyOnly, getStudentProgress);
router.get('/student-full-data/:studentId', protect, facultyOnly, getStudentFullData);

export default router;
