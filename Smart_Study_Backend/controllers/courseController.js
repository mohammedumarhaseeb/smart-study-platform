import mongoose from 'mongoose';
import Course from '../models/Course.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Faculty or Admin)
export const createCourse = async (req, res) => {
    try {
        const { title, description, assignedStudents, deadline, visibility } = req.body;

        // All courses created by faculty are now auto-approved since they are the top-level admins.
        const approvalStatus = 'Approved';

        const course = await Course.create({
            title,
            description,
            createdBy: req.user._id,
            approvalStatus,
            assignedStudents: assignedStudents || [],
            deadline,
            visibility: visibility || false,
        });

        res.status(201).json(course);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all courses (Faculty sees their own, Admin sees all, Student sees assigned)
// @route   GET /api/courses
// @access  Private
export const getCourses = async (req, res) => {
    try {
        let courses;
        if (req.user.role === 'faculty') {
            // Faculty can only see the courses they created
            courses = await Course.find({ createdBy: req.user._id }).populate('createdBy', 'name email').populate('assignedStudents', 'name email');
        } else {
            // Student: only approved courses assigned to them
            courses = await Course.find({
                assignedStudents: req.user._id,
                approvalStatus: 'Approved'
            }).populate('createdBy', 'name email');
        }
        res.json(courses);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get single course with its modules
// @route   GET /api/courses/:id
// @access  Private
export const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('createdBy', 'name email')
            .populate('assignedStudents', 'name email');

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Fetch modules for this course
        const modules = await mongoose.model('Module').find({ courseId: course._id }).sort({ order: 1 });

        res.json({ ...course.toObject(), modules });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Approve or Reject a course
// @route   PUT /api/courses/:id/status
// @access  Private (Admin only)
export const updateCourseStatus = async (req, res) => {
    try {
        const { approvalStatus, visibility } = req.body;

        if (!['Pending', 'Approved', 'Rejected'].includes(approvalStatus)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        course.approvalStatus = approvalStatus;
        if (visibility !== undefined) {
            course.visibility = visibility;
        }

        const updatedCourse = await course.save();
        res.json(updatedCourse);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Assign students to a course
// @route   PUT /api/courses/:id/assign
// @access  Private (Faculty or Admin)
export const assignStudents = async (req, res) => {
    try {
        const { studentIds } = req.body; // Array of student IDs

        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check if user is the creator of the course
        if (course.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to manage assignments for this course' });
        }

        // Ensure all students exist and have student role
        const students = await User.find({ _id: { $in: studentIds }, role: 'student' });
        if (students.length !== studentIds.length) {
            return res.status(400).json({ message: 'One or more invalid student IDs' });
        }

        // Avoid duplicates
        const existingStudents = course.assignedStudents.map(id => id.toString());
        const newStudents = studentIds.filter(id => !existingStudents.includes(id));

        course.assignedStudents.push(...newStudents);
        await course.save();

        // Create notifications for newly assigned students
        if (newStudents.length > 0) {
            const notifications = newStudents.map(studentId => ({
                user: studentId,
                type: 'system',
                title: 'New Course Assignment',
                message: `You have been assigned to a new course: ${course.title}. Click to view your assignments.`,
                actionUrl: '/student/courses'
            }));
            await Notification.insertMany(notifications);
        }

        res.json(course);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private (Faculty or Admin)
export const updateCourse = async (req, res) => {
    try {
        const { title, description, deadline } = req.body;

        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check user authorization
        if (course.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to update this course' });
        }

        course.title = title || course.title;
        course.description = description || course.description;
        course.deadline = deadline !== undefined ? deadline : course.deadline;

        const updatedCourse = await course.save();
        res.json(updatedCourse);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Faculty or Admin)
export const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check user authorization
        if (course.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this course' });
        }

        // Cascading deletes
        const modules = await mongoose.model('Module').find({ courseId: course._id });
        const moduleIds = modules.map(m => m._id);

        await mongoose.model('Quiz').deleteMany({ moduleId: { $in: moduleIds } });
        await mongoose.model('QuizResult').deleteMany({ courseId: course._id });
        await mongoose.model('Progress').deleteMany({ courseId: course._id });
        await mongoose.model('Module').deleteMany({ courseId: course._id });

        await Course.deleteOne({ _id: course._id });
        res.json({ message: 'Course and all related records removed' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

