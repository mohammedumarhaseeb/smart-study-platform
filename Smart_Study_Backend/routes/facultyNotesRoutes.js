import express from 'express';
import {
    createFacultyNote,
    getFacultyNotesByCourse,
    getFacultyNotesByModule,
    updateFacultyNote,
    deleteFacultyNote,
} from '../controllers/facultyNotesController.js';
import { protect, facultyOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Faculty-only write routes
router.post('/create', protect, facultyOnly, createFacultyNote);
router.put('/update/:noteId', protect, facultyOnly, updateFacultyNote);
router.delete('/delete/:noteId', protect, facultyOnly, deleteFacultyNote);

// Read routes – accessible by both faculty and students (role checks in controller)
router.get('/course/:courseId', protect, getFacultyNotesByCourse);
router.get('/module/:moduleId', protect, getFacultyNotesByModule);

export default router;
