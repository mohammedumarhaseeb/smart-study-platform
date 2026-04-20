import FacultyNote from '../models/FacultyNote.js';
import Course from '../models/Course.js';

// ─── Helper: verify faculty owns the course ───────────────────────────────
const assertFacultyCourseOwner = async (courseId, userId) => {
    const course = await Course.findById(courseId);
    if (!course) throw { status: 404, message: 'Course not found' };
    if (course.createdBy.toString() !== userId.toString()) {
        throw { status: 403, message: 'Not authorized – you did not create this course' };
    }
    return course;
};

// @desc    Create a faculty note (course-level or module-level)
// @route   POST /api/faculty-notes/create
// @access  Private/Faculty
export const createFacultyNote = async (req, res) => {
    try {
        const { courseId, moduleId, title, content } = req.body;

        if (!courseId || !title || !content) {
            return res.status(400).json({ message: 'courseId, title and content are required' });
        }

        await assertFacultyCourseOwner(courseId, req.user._id);

        const note = await FacultyNote.create({
            courseId,
            moduleId: moduleId || null,
            title,
            content,
            createdBy: req.user._id,
        });

        res.status(201).json(note);
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message });
    }
};

// @desc    Get all faculty notes for a course (course-level + all module-level)
// @route   GET /api/faculty-notes/course/:courseId
// @access  Private (Faculty who created it, or assigned Student)
export const getFacultyNotesByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        // Students: verify they are assigned to the course
        if (req.user.role === 'student') {
            const course = await Course.findById(courseId);
            if (!course) return res.status(404).json({ message: 'Course not found' });
            const isAssigned = course.assignedStudents.some(
                (sid) => sid.toString() === req.user._id.toString()
            );
            if (!isAssigned) {
                return res.status(403).json({ message: 'Not authorized to view notes for this course' });
            }
        }

        const notes = await FacultyNote.find({ courseId })
            .sort({ moduleId: 1, createdAt: -1 })
            .populate('moduleId', 'title order')
            .populate('createdBy', 'name');

        res.status(200).json(notes);
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message });
    }
};

// @desc    Get faculty notes for a specific module
// @route   GET /api/faculty-notes/module/:moduleId
// @access  Private (Faculty or Student)
export const getFacultyNotesByModule = async (req, res) => {
    try {
        const { moduleId } = req.params;

        const notes = await FacultyNote.find({ moduleId })
            .sort({ createdAt: -1 })
            .populate('createdBy', 'name');

        res.status(200).json(notes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Update a faculty note (title / content)
// @route   PUT /api/faculty-notes/update/:noteId
// @access  Private/Faculty (owner only)
export const updateFacultyNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const { title, content } = req.body;

        const note = await FacultyNote.findById(noteId);
        if (!note) return res.status(404).json({ message: 'Note not found' });

        if (note.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to edit this note' });
        }

        note.title = title || note.title;
        note.content = content || note.content;
        const updated = await note.save();

        res.status(200).json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Delete a faculty note
// @route   DELETE /api/faculty-notes/delete/:noteId
// @access  Private/Faculty (owner only)
export const deleteFacultyNote = async (req, res) => {
    try {
        const { noteId } = req.params;

        const note = await FacultyNote.findById(noteId);
        if (!note) return res.status(404).json({ message: 'Note not found' });

        if (note.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this note' });
        }

        await note.deleteOne();
        res.status(200).json({ message: 'Note deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
