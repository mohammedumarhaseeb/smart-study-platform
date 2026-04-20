import express from 'express';
import {
    createQuiz,
    getQuizByModule,
    submitQuiz,
    getStudentQuizResults,
    getFacultyModuleResults
} from '../controllers/quizController.js';
import { protect, facultyOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/:moduleId/quiz')
    .post(protect, facultyOnly, createQuiz)
    .get(protect, getQuizByModule);

router.route('/:quizId/submit')
    .post(protect, studentOnly, submitQuiz);

router.route('/results/student')
    .get(protect, studentOnly, getStudentQuizResults);

router.route('/results/module/:moduleId')
    .get(protect, facultyOnly, getFacultyModuleResults);

export default router;
