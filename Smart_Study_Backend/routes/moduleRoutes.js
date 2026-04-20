import express from 'express';
import {
    createModule,
    getModulesByCourse,
    updateModule,
    deleteModule
} from '../controllers/moduleController.js';
import { protect, facultyOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/:courseId/modules')
    .post(protect, facultyOnly, createModule)
    .get(protect, getModulesByCourse);

router.route('/:courseId/modules/:moduleId')
    .put(protect, facultyOnly, updateModule)
    .delete(protect, facultyOnly, deleteModule);

export default router;
