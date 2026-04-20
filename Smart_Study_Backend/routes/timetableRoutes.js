import express from 'express';
import { createTimetableEntry, getTimetable, updateTimetableEntry, deleteTimetableEntry } from '../controllers/timetableController.js';
import { protect, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/create', protect, studentOnly, createTimetableEntry);
router.get('/:studentId', protect, getTimetable);
router.put('/update/:id', protect, studentOnly, updateTimetableEntry);
router.delete('/delete/:id', protect, studentOnly, deleteTimetableEntry);

export default router;
