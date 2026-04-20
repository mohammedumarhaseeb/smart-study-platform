import express from 'express';
import { getSystemAnalytics, getAllUsers, deleteUser, filterStudents } from '../controllers/managementController.js';
import { protect, facultyOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/analytics', protect, facultyOnly, getSystemAnalytics);
router.get('/users', protect, facultyOnly, getAllUsers);
router.get('/students/filter', protect, facultyOnly, filterStudents);
router.delete('/users/:id', protect, facultyOnly, deleteUser);

export default router;
