import mongoose from 'mongoose';
import Module from '../models/Module.js';
import Course from '../models/Course.js';

// @desc    Create a new module for a course
// @route   POST /api/courses/:courseId/modules
// @access  Private (Faculty or Admin)
export const createModule = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { title, description, content, videoUrl, documentUrl, resources, order } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Ensure the faculty user created this course
        if (course.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to add modules to this course' });
        }

        const sanitizeUrl = (url) => {
            if (!url) return "";
            const clean = url.trim();
            return (clean.toLowerCase() === "undefined" || clean.toLowerCase() === "null") ? "" : clean;
        };

        const module = await Module.create({
            courseId,
            title,
            description,
            content,
            videoUrl: sanitizeUrl(videoUrl),
            documentUrl: sanitizeUrl(documentUrl),
            resources: resources || [],
            order
        });

        res.status(201).json(module);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get modules for a specific course
// @route   GET /api/courses/:courseId/modules
// @access  Private (Enrolled Student, Creator Faculty, or Admin)
export const getModulesByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check access
        const isCreator = req.user.role === 'faculty' && course.createdBy.toString() === req.user._id.toString();
        const isEnrolled = course.assignedStudents.some(id => id.toString() === req.user._id.toString());

        if (!isCreator && (!isEnrolled || course.approvalStatus !== 'Approved')) {
            return res.status(403).json({ message: 'Not authorized to view these modules' });
        }

        const modules = await Module.find({ courseId }).sort({ order: 1 });
        res.json(modules);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update a module
// @route   PUT /api/courses/:courseId/modules/:moduleId
// @access  Private (Faculty Creator or Admin)
export const updateModule = async (req, res) => {
    try {
        const { courseId, moduleId } = req.params;
        const { title, description, content, videoUrl, documentUrl, order } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Must be creator or admin
        if (course.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to update modules for this course' });
        }

        let module = await Module.findOne({ _id: moduleId, courseId });
        if (!module) {
            return res.status(404).json({ message: 'Module not found' });
        }

        const sanitizeUrl = (url) => {
            if (!url) return "";
            const clean = url.trim();
            return (clean.toLowerCase() === "undefined" || clean.toLowerCase() === "null") ? "" : clean;
        };

        module.title = title || module.title;
        module.description = description !== undefined ? description : module.description;
        module.content = content !== undefined ? content : module.content;
        module.videoUrl = videoUrl !== undefined ? sanitizeUrl(videoUrl) : module.videoUrl;
        module.documentUrl = documentUrl !== undefined ? sanitizeUrl(documentUrl) : module.documentUrl;
        module.order = order || module.order;

        const updatedModule = await module.save();
        res.json(updatedModule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a module
// @route   DELETE /api/courses/:courseId/modules/:moduleId
// @access  Private (Faculty Creator or Admin)
export const deleteModule = async (req, res) => {
    try {
        const { courseId, moduleId } = req.params;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Must be creator or admin
        if (course.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete modules from this course' });
        }

        const module = await Module.findOne({ _id: moduleId, courseId });
        if (!module) {
            return res.status(404).json({ message: 'Module not found' });
        }

        // Cascading delete related quizzes
        await mongoose.model('Quiz').deleteMany({ moduleId: module._id });

        await Module.deleteOne({ _id: module._id });
        res.json({ message: 'Module and associated quizzes removed' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
