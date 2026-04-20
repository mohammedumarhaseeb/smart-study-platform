import User from '../models/User.js';
import Progress from '../models/Progress.js';
import Assignment from '../models/Assignment.js';
import StudySession from '../models/StudySession.js';
import Note from '../models/Note.js';
import Timetable from '../models/Timetable.js';
import QuizResult from '../models/QuizResult.js';
import AcademicMarks from '../models/AcademicMarks.js';

// @desc    Get filtered student list
// @route   GET /api/faculty/students
// @access  Private/Faculty
export const getStudentList = async (req, res) => {
    try {
        const { department, year, section, search } = req.query;

        const filterQuery = { role: 'student' };
        if (department) filterQuery.department = department;
        if (year) filterQuery.year = year;
        if (section) filterQuery.section = section;

        if (search) {
            filterQuery.$or = [
                { name: { $regex: search, $options: 'i' } },
                { rollNo: { $regex: search, $options: 'i' } },
            ];
        }

        const students = await User.find(filterQuery)
            .select('-password -resetPasswordToken -resetPasswordExpire')
            .sort({ name: 1 });

        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get student progress summary
// @route   GET /api/faculty/student-progress/:studentId
// @access  Private/Faculty
export const getStudentProgress = async (req, res) => {
    try {
        const { studentId } = req.params;

        const student = await User.findById(studentId).select('-password');
        if (!student || student.role !== 'student') {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Fetch all data in parallel
        const [progressRecords, quizResults, studySessions, assignments, marks] = await Promise.all([
            Progress.find({ studentId }).populate('courseId', 'title').populate('modulesCompleted', 'title'),
            QuizResult.find({ studentId }).populate('quizId', 'title').populate('courseId', 'title'),
            StudySession.find({ student: studentId }).sort({ createdAt: -1 }).limit(20),
            Assignment.find({ studentId }).populate('courseId', 'title').populate('moduleId', 'title'),
            AcademicMarks.find({ student: studentId }).sort({ semester: -1 }).limit(10),
        ]);

        // Compute study analytics
        let totalEffectiveTime = 0;
        let totalFocus = 0;
        studySessions.forEach(s => {
            totalEffectiveTime += (s.studyDuration - s.breakDuration);
            totalFocus += s.focusLevel;
        });
        const avgFocus = studySessions.length > 0 ? (totalFocus / studySessions.length).toFixed(1) : 0;

        // Compute assignment stats
        const completed = assignments.filter(a => a.status === 'Completed').length;
        const inProgress = assignments.filter(a => a.status === 'In Progress').length;
        const notStarted = assignments.filter(a => a.status === 'Not Started').length;

        // Placement score quick calc
        const avgMarks = marks.length > 0
            ? marks.reduce((acc, m) => acc + (m.marksObtained / m.totalMarks) * 100, 0) / marks.length
            : 0;

        // At-risk detection
        const isAtRisk = avgMarks < 50 || (assignments.length > 0 && completed / assignments.length < 0.3);
        const performanceTag = avgMarks >= 75 ? 'Good' : avgMarks >= 50 ? 'Average' : 'Needs Improvement';

        res.json({
            student,
            progress: progressRecords,
            quizResults,
            studyStats: {
                totalSessions: studySessions.length,
                totalEffectiveTime,
                avgFocus,
                recentSessions: studySessions.slice(0, 5),
            },
            assignmentStats: { total: assignments.length, completed, inProgress, notStarted, assignments },
            academicMarks: marks,
            avgAcademicScore: avgMarks.toFixed(1),
            isAtRisk,
            performanceTag,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get full student data for view mode
// @route   GET /api/faculty/student-full-data/:studentId
// @access  Private/Faculty
export const getStudentFullData = async (req, res) => {
    try {
        const { studentId } = req.params;

        const student = await User.findById(studentId).select('-password');
        if (!student || student.role !== 'student') {
            return res.status(404).json({ message: 'Student not found' });
        }

        const [studySessions, notes, timetable, assignments, quizResults, progressRecords, marks] = await Promise.all([
            StudySession.find({ student: studentId }).sort({ createdAt: -1 }),
            Note.find({ studentId }).populate('courseId', 'title').populate('moduleId', 'title'),
            Timetable.find({ studentId }),
            Assignment.find({ studentId }).populate('courseId', 'title').populate('moduleId', 'title'),
            QuizResult.find({ studentId }).populate('quizId', 'title').populate('courseId', 'title'),
            Progress.find({ studentId }).populate('courseId', 'title').populate('modulesCompleted', 'title'),
            AcademicMarks.find({ student: studentId }).sort({ semester: -1 }),
        ]);

        // Placement score
        const avgMarks = marks.length > 0
            ? marks.reduce((acc, m) => acc + (m.marksObtained / m.totalMarks) * 100, 0) / marks.length : 0;

        res.json({
            studentDetails: student,
            studySessions,
            notes,
            timetable,
            assignments,
            quizResults,
            progress: progressRecords,
            academicMarks: marks,
            placementScore: avgMarks.toFixed(1),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
