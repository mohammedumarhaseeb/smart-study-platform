import Progress from '../models/Progress.js';
import ModuleProgress from '../models/ModuleProgress.js';
import Course from '../models/Course.js';
import Module from '../models/Module.js';
import QuizResult from '../models/QuizResult.js';
import Quiz from '../models/Quiz.js';

// ─────────────────────────────────────────────────────────
// HELPER: recalculate and save course-level Progress
// ─────────────────────────────────────────────────────────
const recalculateCourseProgress = async (studentId, courseId) => {
    const totalModules = await Module.countDocuments({ courseId });
    const completedModules = await ModuleProgress.countDocuments({
        studentId,
        courseId,
        isModuleCompleted: true,
    });

    let progress = await Progress.findOne({ studentId, courseId });
    if (!progress) {
        progress = new Progress({ studentId, courseId, modulesCompleted: [] });
    }

    progress.completionPercentage = totalModules > 0
        ? Math.round((completedModules / totalModules) * 100)
        : 0;
    progress.isCompleted = progress.completionPercentage === 100;
    progress.lastAccessedAt = Date.now();

    // Keep modulesCompleted array in sync (for backward compat)
    const completedModuleIds = (await ModuleProgress.find({ studentId, courseId, isModuleCompleted: true }))
        .map(mp => mp.moduleId);
    progress.modulesCompleted = completedModuleIds;

    await progress.save();
    return progress;
};

// ─────────────────────────────────────────────────────────
// GET /api/progress/:studentId
// ─────────────────────────────────────────────────────────
export const getStudentProgress = async (req, res) => {
    try {
        const { studentId } = req.params;

        if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
            return res.status(401).json({ message: 'Not authorized to view this progress' });
        }

        const quizResults = await QuizResult.find({ studentId });
        const dashboardData = {
            overallProgress: 0,
            courses: [],
            quizzesAttempted: quizResults.length,
            totalQuizzesAvailable: 0,
        };

        const allCourses = await Course.find({ assignedStudents: studentId });

        for (const course of allCourses) {
            const modules = await Module.find({ courseId: course._id });

            for (const mod of modules) {
                const quizCount = await Quiz.countDocuments({ moduleId: mod._id });
                dashboardData.totalQuizzesAvailable += quizCount;
            }

            const totalModulesInCourse = modules.length;
            const completedModulesCount = await ModuleProgress.countDocuments({
                studentId,
                courseId: course._id,
                isModuleCompleted: true,
            });

            const completionPercentage = totalModulesInCourse > 0
                ? Math.round((completedModulesCount / totalModulesInCourse) * 100)
                : 0;

            let status = 'Not Started';
            if (completionPercentage > 0 && completionPercentage < 100) status = 'In Progress';
            if (completionPercentage === 100) status = 'Completed';

            dashboardData.courses.push({
                courseId: course._id,
                courseName: course.title,
                completedModules: completedModulesCount,
                totalModules: totalModulesInCourse,
                progressPercentage: completionPercentage,
                status,
            });
        }

        if (dashboardData.courses.length > 0) {
            const sumPercentages = dashboardData.courses.reduce((acc, curr) => acc + curr.progressPercentage, 0);
            dashboardData.overallProgress = Math.round(sumPercentages / dashboardData.courses.length);
        }

        res.status(200).json(dashboardData);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────────────────
// GET /api/progress/module/:moduleId
// Get student's step-progress for a specific module
// ─────────────────────────────────────────────────────────
export const getModuleProgress = async (req, res) => {
    try {
        const { moduleId } = req.params;
        const studentId = req.user._id;

        let mp = await ModuleProgress.findOne({ studentId, moduleId });
        if (!mp) {
            // Return empty progress (no record yet)
            return res.json({
                videoCompleted: false,
                documentCompleted: false,
                quizCompleted: false,
                isModuleCompleted: false,
                quizScore: 0,
            });
        }
        res.json(mp);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────────────────
// POST /api/progress/video-complete
// Mark video step as complete for a module
// ─────────────────────────────────────────────────────────
export const markVideoComplete = async (req, res) => {
    try {
        const { moduleId } = req.body;
        if (!moduleId) return res.status(400).json({ message: 'moduleId is required' });

        const module = await Module.findById(moduleId);
        if (!module) return res.status(404).json({ message: 'Module not found' });

        const studentId = req.user._id;

        let mp = await ModuleProgress.findOne({ studentId, moduleId });
        if (!mp) {
            mp = new ModuleProgress({
                studentId,
                moduleId,
                courseId: module.courseId,
            });
        }

        mp.videoCompleted = true;
        await mp.save();

        res.json({ message: 'Video marked as complete', progress: mp });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────────────────
// POST /api/progress/document-complete
// Mark document step as complete — only if video is done
// ─────────────────────────────────────────────────────────
export const markDocumentComplete = async (req, res) => {
    try {
        const { moduleId } = req.body;
        if (!moduleId) return res.status(400).json({ message: 'moduleId is required' });

        const module = await Module.findById(moduleId);
        if (!module) return res.status(404).json({ message: 'Module not found' });

        const studentId = req.user._id;

        let mp = await ModuleProgress.findOne({ studentId, moduleId });
        if (!mp) {
            mp = new ModuleProgress({
                studentId,
                moduleId,
                courseId: module.courseId,
            });
        }

        const hasVideo = !!module.videoUrl && module.videoUrl.trim() !== "" && module.videoUrl !== "undefined" && module.videoUrl !== "null";
        if (hasVideo && !mp.videoCompleted) {
            return res.status(403).json({ message: 'Complete the video first before marking the document.' });
        }

        mp.documentCompleted = true;
        await mp.save();

        res.json({ message: 'Document marked as complete', progress: mp });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
