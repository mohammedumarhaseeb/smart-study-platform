import express from 'express';
import { createAssignments, getStudentAssignments, updateAssignmentStatus } from '../controllers/assignmentController.js';
import { protect, facultyOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/create', protect, facultyOnly, createAssignments);
router.get('/student', protect, studentOnly, getStudentAssignments);
router.put('/:id/status', protect, studentOnly, updateAssignmentStatus);

export default router;
