import express from 'express';
import {
    createCourse,
    getCourses,
    getCourseById,
    updateCourseStatus,
    assignStudents,
    updateCourse,
    deleteCourse
} from '../controllers/courseController.js';
import { protect, facultyOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .post(protect, facultyOnly, createCourse)
    .get(protect, getCourses);

router.route('/:id')
    .get(protect, getCourseById)
    .put(protect, facultyOnly, updateCourse)
    .delete(protect, facultyOnly, deleteCourse);

router.route('/:id/status')
    .put(protect, facultyOnly, updateCourseStatus);

router.route('/:id/assign')
    .put(protect, facultyOnly, assignStudents);

export default router;
