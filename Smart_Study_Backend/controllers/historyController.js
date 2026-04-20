import AcademicMarks from '../models/AcademicMarks.js';

// @desc    Get 4-year academic growth history
// @route   GET /api/history/growth
// @access  Private (Student/Assigned Faculty)
export const getAcademicGrowthTracking = async (req, res) => {
    try {
        const studentId = req.query.studentId || req.user._id;

        // Aggregate marks by semester to show growth curve
        const history = await AcademicMarks.aggregate([
            { $match: { student: studentId } },
            {
                $group: {
                    _id: "$semester",
                    averageMarks: { $avg: "$marksObtained" },
                    totalMarks: { $sum: "$totalMarks" },
                    subjects: { $push: { subject: "$subject", marks: "$marksObtained" } }
                }
            },
            { $sort: { _id: 1 } } // Sort by semester ascending
        ]);

        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
