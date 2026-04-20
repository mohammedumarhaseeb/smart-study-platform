import express from 'express';
import { createNote, getNotesByModule, updateNote, deleteNote } from '../controllers/notesController.js';
import { protect, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/create', protect, studentOnly, createNote);
router.get('/:studentId/:moduleId', protect, getNotesByModule); // Can be accessed by student, or faculty if needed, but we check role in controller
router.put('/update/:noteId', protect, studentOnly, updateNote);
router.delete('/delete/:noteId', protect, studentOnly, deleteNote);

export default router;
