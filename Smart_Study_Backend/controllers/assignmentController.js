import Assignment from '../models/Assignment.js';

// @desc    Create a new assignment for multiple students
// @route   POST /api/assignments/create
// @access  Private/Faculty
export const createAssignments = async (req, res) => {
    try {
        const { courseId, moduleId, studentIds, deadline } = req.body;
        const facultyId = req.user._id;

        if (!courseId || !moduleId || !studentIds || !studentIds.length) {
            return res.status(400).json({ message: 'Missing required assignment fields' });
        }

        const assignments = studentIds.map((studentId) => ({
            studentId,
            facultyId,
            courseId,
            moduleId,
            deadline: deadline || null
        }));

        await Assignment.insertMany(assignments);

        res.status(201).json({ message: 'Assignments created successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get assignments for a student
// @route   GET /api/assignments/student
// @access  Private/Student
export const getStudentAssignments = async (req, res) => {
    try {
        const studentId = req.user._id;

        const assignments = await Assignment.find({ studentId })
            .populate('courseId', 'title description')
            .populate('moduleId', 'title description videoUrl');

        res.json(assignments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update assignment status
// @route   PUT /api/assignments/:id/status
// @access  Private/Student
export const updateAssignmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Only the assigned student can update their status
        if (assignment.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this assignment' });
        }

        if (!['Not Started', 'In Progress', 'Completed'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        assignment.status = status;
        await assignment.save();

        res.json(assignment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
