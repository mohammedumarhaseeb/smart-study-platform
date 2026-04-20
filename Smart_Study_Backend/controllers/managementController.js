import User from '../models/User.js';
import StudySession from '../models/StudySession.js';

// @desc    Get system-wide analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getSystemAnalytics = async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalFaculty = await User.countDocuments({ role: 'faculty' });
        const totalSessions = await StudySession.countDocuments();

        // Aggregate total study time across system
        const sessionStats = await StudySession.aggregate([
            {
                $group: {
                    _id: null,
                    totalPlatformMinutes: { $sum: "$duration" },
                    avgPlatformFocus: { $avg: "$focusLevel" }
                }
            }
        ]);

        const totalMinutes = sessionStats.length > 0 ? sessionStats[0].totalPlatformMinutes : 0;
        const avgFocus = sessionStats.length > 0 ? sessionStats[0].avgPlatformFocus.toFixed(1) : 0;

        res.json({
            totalStudents,
            totalFaculty,
            totalSessions,
            totalStudyHours: Math.round(totalMinutes / 60),
            averageSystemFocus: avgFocus
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users
// @route   GET /api/management/users
// @access  Private/Faculty
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a user
// @route   DELETE /api/management/users/:id
// @access  Private/Faculty
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Ensure a faculty cannot delete themselves
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot delete your own account here' });
        }

        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Filter students based on academic data
// @route   GET /api/management/students/filter
// @access  Private/Faculty
export const filterStudents = async (req, res) => {
    try {
        const { department, year, section } = req.query;

        const filterQuery = { role: 'student' };
        if (department) filterQuery.department = department;
        if (year) filterQuery.year = year;
        if (section) filterQuery.section = section;

        const students = await User.find(filterQuery).select('-password');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
