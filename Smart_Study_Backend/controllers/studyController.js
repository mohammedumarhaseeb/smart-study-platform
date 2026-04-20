import StudySession from '../models/StudySession.js';
import AcademicMarks from '../models/AcademicMarks.js';

// @desc    Log a new study session
// @route   POST /api/study/session
// @access  Private (Student)
export const logStudySession = async (req, res) => {
    const { subject, studyDuration, breakDuration, focusLevel, category } = req.body;

    try {
        const session = await StudySession.create({
            student: req.user._id, // Assumes authMiddleware attaches the student's ID here if testing, otherwise lookup Student model
            subject,
            studyDuration,
            breakDuration,
            focusLevel,
            category,
        });

        res.status(201).json(session);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all study sessions for a student
// @route   GET /api/study/sessions
// @access  Private (Student/Assigned Faculty)
export const getStudySessions = async (req, res) => {
    try {
        // Basic implementation: if student, get own; if faculty, get for assigned student (requires studentId param)
        const studentId = req.query.studentId || req.user._id;

        // TODO: Add authorization check so faculty can only see their assigned students

        const sessions = await StudySession.find({ student: studentId }).sort({ date: -1 });
        res.json(sessions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Calculate effective study time and productivity score
// @route   GET /api/study/analytics
// @access  Private (Student)
export const getStudyAnalytics = async (req, res) => {
    try {
        const studentId = req.user._id;
        const sessions = await StudySession.find({ student: studentId });

        let totalEffectiveTime = 0;
        let totalProductivityScore = 0;

        sessions.forEach(session => {
            const effectiveTime = session.studyDuration - session.breakDuration;
            const productivityScore = effectiveTime * session.focusLevel;

            totalEffectiveTime += effectiveTime;
            totalProductivityScore += productivityScore;
        });

        res.json({
            totalSessions: sessions.length,
            totalEffectiveTime,
            totalProductivityScore,
            averageProductivity: sessions.length > 0 ? (totalProductivityScore / sessions.length).toFixed(2) : 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
