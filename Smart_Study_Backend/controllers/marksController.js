import AcademicMarks from '../models/AcademicMarks.js';

// @desc    Log academic marks
// @route   POST /api/marks
// @access  Private (Student)
export const logAcademicMarks = async (req, res) => {
    const { subject, semester, marksObtained, totalMarks } = req.body;

    try {
        const marks = await AcademicMarks.create({
            student: req.user._id,
            subject,
            semester,
            marksObtained,
            totalMarks,
        });

        res.status(201).json(marks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get academic marks for a student
// @route   GET /api/marks
// @access  Private (Student/Assigned Faculty)
export const getAcademicMarks = async (req, res) => {
    try {
        const studentId = req.query.studentId || req.user._id;

        const marks = await AcademicMarks.find({ student: studentId }).sort({ semester: 1 });
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
