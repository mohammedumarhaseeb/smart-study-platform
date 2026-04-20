import User from '../models/User.js';
import Assignment from '../models/Assignment.js';
import QuizResult from '../models/QuizResult.js';
import StudySession from '../models/StudySession.js';

// Helper: compute metrics for an array of students
const computeLeaderboard = (students, allAssignments, allQuizResults, allStudySessions) => {
    let maxStudyTimeInClass = 1;

    const studentMetrics = students.map(student => {
        const studentId = student._id.toString();

        // 1. Course Completion %
        const studentAssignments = allAssignments.filter(a => a.studentId.toString() === studentId);
        const totalModules = studentAssignments.length;
        const completedModules = studentAssignments.filter(a => a.status === 'Completed').length;
        const courseCompletionRaw = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;

        // 2. Quiz Average Score %
        const studentQuizzes = allQuizResults.filter(q => q.studentId.toString() === studentId);
        let totalQuizPercentage = 0;
        studentQuizzes.forEach(q => totalQuizPercentage += q.percentage);
        const quizAverageRaw = studentQuizzes.length > 0 ? (totalQuizPercentage / studentQuizzes.length) : 0;

        // 3. Total Study Time
        const studentSessions = allStudySessions.filter(s => s.student && s.student.toString() === studentId);
        let totalStudyMinutes = 0;
        studentSessions.forEach(s => totalStudyMinutes += s.studyDuration);
        const studyTimeHours = totalStudyMinutes / 60;

        if (studyTimeHours > maxStudyTimeInClass) maxStudyTimeInClass = studyTimeHours;

        return {
            _id: student._id,
            name: student.name,
            rollNo: student.rollNo || 'N/A',
            department: student.department || 'N/A',
            year: student.year || 'N/A',
            section: student.section || 'N/A',
            lastLogin: student.lastLogin || null,
            courseCompletionRaw,
            quizAverageRaw,
            studyTimeHours,
        };
    });

    let leaderboard = studentMetrics.map(metric => {
        const studyScore = (metric.studyTimeHours / maxStudyTimeInClass) * 100;
        const finalScore =
            (metric.courseCompletionRaw * 0.4) +
            (metric.quizAverageRaw * 0.3) +
            (studyScore * 0.3);

        let status = 'Low';
        if (finalScore > 80) status = 'Active';
        else if (finalScore >= 50) status = 'Moderate';

        return {
            ...metric,
            finalScore: parseFloat(finalScore.toFixed(2)),
            status,
            courseCompletion: parseFloat(metric.courseCompletionRaw.toFixed(1)),
            quizAverageScore: parseFloat(metric.quizAverageRaw.toFixed(1)),
            studyTimeHours: parseFloat(metric.studyTimeHours.toFixed(2)),
        };
    });

    leaderboard.sort((a, b) => b.finalScore - a.finalScore);
    leaderboard = leaderboard.map((item, index) => ({ ...item, rank: index + 1 }));

    const totalCompletion = leaderboard.reduce((acc, cur) => acc + cur.courseCompletion, 0);
    const totalQuiz = leaderboard.reduce((acc, cur) => acc + cur.quizAverageScore, 0);
    const n = leaderboard.length;

    return {
        leaderboard,
        classAverages: {
            completion: n > 0 ? parseFloat((totalCompletion / n).toFixed(1)) : 0,
            quiz: n > 0 ? parseFloat((totalQuiz / n).toFixed(1)) : 0,
        },
        totalStudents: n,
        activeCount:   leaderboard.filter(l => l.status === 'Active').length,
        moderateCount: leaderboard.filter(l => l.status === 'Moderate').length,
        lowCount:      leaderboard.filter(l => l.status === 'Low').length,
    };
};

// @desc    Get Classroom Dashboard Analytics (with optional filters)
// @route   GET /api/classroom/dashboard?year=1&section=A&department=CSE
// @access  Private
export const getClassroomDashboard = async (req, res) => {
    try {
        const { year, section, department } = req.query;

        // Fetch all students; then narrow down based on query params
        const allStudents = await User.find({ role: 'student' }).select('-password');

        // Build distinct meta values for filter dropdowns
        const years       = [...new Set(allStudents.map(s => s.year).filter(Boolean))].sort();
        const sections    = [...new Set(allStudents.map(s => s.section).filter(Boolean))].sort();
        const departments = [...new Set(allStudents.map(s => s.department).filter(Boolean))].sort();

        // Apply filters
        let students = allStudents;
        if (year)       students = students.filter(s => s.year === year);
        if (section)    students = students.filter(s => s.section === section);
        if (department) students = students.filter(s => s.department === department);

        const allAssignments  = await Assignment.find({});
        const allQuizResults  = await QuizResult.find({});
        const allStudySessions = await StudySession.find({});

        const result = computeLeaderboard(students, allAssignments, allQuizResults, allStudySessions);

        res.json({
            ...result,
            filters: { year: year || '', section: section || '', department: department || '' },
            filterOptions: { years, sections, departments },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
