import Quiz from '../models/Quiz.js';
import Module from '../models/Module.js';
import Course from '../models/Course.js';
import QuizResult from '../models/QuizResult.js';
import Progress from '../models/Progress.js';
import ModuleProgress from '../models/ModuleProgress.js';

// @desc    Create a quiz for a module
// @route   POST /api/modules/:moduleId/quiz
// @access  Private (Faculty or Admin)
export const createQuiz = async (req, res) => {
    try {
        const { moduleId } = req.params;
        const { title, questions, passingPercentage } = req.body;

        const module = await Module.findById(moduleId);
        if (!module) return res.status(404).json({ message: 'Module not found' });

        const course = await Course.findById(module.courseId);
        if (course.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to create a quiz for this course' });
        }

        const quiz = await Quiz.create({
            moduleId,
            title,
            questions,
            passingPercentage: passingPercentage || 50,
        });

        res.status(201).json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get quiz for a module
// @route   GET /api/modules/:moduleId/quiz
// @access  Private (Enrolled Student, Creator Faculty, or Admin)
export const getQuizByModule = async (req, res) => {
    try {
        const { moduleId } = req.params;

        const module = await Module.findById(moduleId);
        if (!module) return res.status(404).json({ message: 'Module not found' });

        const course = await Course.findById(module.courseId);
        const isCreator = req.user.role === 'faculty' && course.createdBy.toString() === req.user._id.toString();
        const isEnrolled = course.assignedStudents.some(id => id.toString() === req.user._id.toString());

        if (!isCreator && (!isEnrolled || course.approvalStatus !== 'Approved')) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const quiz = await Quiz.findOne({ moduleId });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found for this module' });

        // If student, don't send correct answers
        if (req.user.role === 'student') {
            const sanitizedQuiz = quiz.toObject();
            sanitizedQuiz.questions = sanitizedQuiz.questions.map(q => {
                const { correctAnswer, explanation, ...rest } = q;
                return rest;
            });
            return res.json(sanitizedQuiz);
        }

        res.json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Submit a quiz and get results
// @route   POST /api/quizzes/:quizId/submit
// @access  Private (Student)
export const submitQuiz = async (req, res) => {
    try {
        const { quizId } = req.params;
        const { answers } = req.body; // Array of { questionId, selectedOption }

        const quiz = await Quiz.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        const module = await Module.findById(quiz.moduleId);
        if (!module) return res.status(404).json({ message: 'Module not found' });

        // ── SECURITY: Validate document step is complete before allowing quiz ──
        const studentId = req.user._id;
        const mp = await ModuleProgress.findOne({ studentId, moduleId: quiz.moduleId });

        // If module has a documentUrl, document must be completed first
        if (module.documentUrl && (!mp || !mp.documentCompleted)) {
            return res.status(403).json({
                message: 'Complete the document reading step before attempting the quiz.',
            });
        }
        // Video must always be completed first (if module has a video)
        if (module.videoUrl && (!mp || !mp.videoCompleted)) {
            return res.status(403).json({
                message: 'Complete the video step before attempting the quiz.',
            });
        }

        let marksObtained = 0;
        const totalMarks = quiz.questions.length;
        const processedAnswers = [];

        quiz.questions.forEach(q => {
            const studentAnswer = answers.find(a => a.questionId.toString() === q._id.toString());
            const isCorrect = studentAnswer && studentAnswer.selectedOption === q.correctAnswer;
            if (isCorrect) marksObtained++;
            processedAnswers.push({
                questionId: q._id,
                selectedOption: studentAnswer ? studentAnswer.selectedOption : null,
                isCorrect,
            });
        });

        const percentage = (marksObtained / totalMarks) * 100;
        const passed = percentage >= quiz.passingPercentage;

        // Save quiz result
        const result = await QuizResult.create({
            studentId,
            quizId,
            moduleId: quiz.moduleId,
            courseId: module.courseId,
            marksObtained,
            totalMarks,
            percentage,
            passed,
            answers: processedAnswers,
        });

        // ── Update ModuleProgress ──
        let moduleProgress = mp;
        if (!moduleProgress) {
            moduleProgress = new ModuleProgress({ studentId, moduleId: quiz.moduleId, courseId: module.courseId });
        }
        moduleProgress.quizCompleted = true;
        moduleProgress.quizScore = Math.round(percentage);

        // Mark module complete when all 3 steps done
        const videoOk  = !module.videoUrl    || moduleProgress.videoCompleted;
        const docOk    = !module.documentUrl || moduleProgress.documentCompleted;
        if (videoOk && docOk && moduleProgress.quizCompleted) {
            moduleProgress.isModuleCompleted = true;
            moduleProgress.completedAt = new Date();
        }
        await moduleProgress.save();

        // ── Recalculate course-level Progress ──
        const totalModules = await Module.countDocuments({ courseId: module.courseId });
        const completedModules = await ModuleProgress.countDocuments({
            studentId,
            courseId: module.courseId,
            isModuleCompleted: true,
        });

        let progress = await Progress.findOne({ studentId, courseId: module.courseId });
        if (!progress) {
            progress = new Progress({ studentId, courseId: module.courseId, modulesCompleted: [] });
        }
        if (moduleProgress.isModuleCompleted && !progress.modulesCompleted.some(id => id.toString() === quiz.moduleId.toString())) {
            progress.modulesCompleted.push(quiz.moduleId);
        }
        progress.completionPercentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;
        progress.isCompleted = progress.completionPercentage === 100;
        progress.lastAccessedAt = Date.now();
        await progress.save();

        res.json({ result, passed, percentage, marksObtained, totalMarks, moduleProgress });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all quiz results for logged in student
// @route   GET /api/quizzes/results/student
// @access  Private (Student)
export const getStudentQuizResults = async (req, res) => {
    try {
        const results = await QuizResult.find({ studentId: req.user._id })
            .populate('courseId', 'title')
            .populate('moduleId', 'title')
            .populate('quizId', 'title passingPercentage rounded totalMarks')
            .sort({ createdAt: -1 });

        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all student results for a specific module's quiz
// @route   GET /api/quizzes/results/module/:moduleId
// @access  Private (Faculty or Admin)
export const getFacultyModuleResults = async (req, res) => {
    try {
        const { moduleId } = req.params;

        // Ensure module exists and check authorization if needed
        const module = await Module.findById(moduleId);
        if (!module) return res.status(404).json({ message: 'Module not found' });

        const course = await Course.findById(module.courseId);
        if (course.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view these results' });
        }

        const results = await QuizResult.find({ moduleId })
            .populate('studentId', 'name email')
            .populate('quizId', 'title passingPercentage')
            .sort({ percentage: -1 }); // Sort by highest score first

        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
