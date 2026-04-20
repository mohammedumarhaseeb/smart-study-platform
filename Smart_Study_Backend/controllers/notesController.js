import Note from '../models/Note.js';
import Module from '../models/Module.js';

// @desc    Create a new note
// @route   POST /api/notes/create
// @access  Private/Student
export const createNote = async (req, res) => {
    try {
        const { courseId, moduleId, content } = req.body;

        if (!courseId || !moduleId || !content) {
            return res.status(400).json({ message: 'Please provide courseId, moduleId, and content' });
        }

        const note = await Note.create({
            studentId: req.user._id,
            courseId,
            moduleId,
            content
        });

        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get notes for a specific module for the logged in student
// @route   GET /api/notes/:studentId/:moduleId
// @access  Private/Student
export const getNotesByModule = async (req, res) => {
    try {
        const { studentId, moduleId } = req.params;
        
        // Ensure the user is only fetching their own notes (unless admin/faculty, but let's just assert ownership by matching req.user._id if user is a student)
        if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
             return res.status(401).json({ message: 'Not authorized to view these notes' });
        }

        const notes = await Note.find({ studentId, moduleId }).sort({ createdAt: -1 });
        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a note by ID
// @route   PUT /api/notes/update/:noteId
// @access  Private/Student
export const updateNote = async (req, res) => {
    try {
        const { noteId } = req.params;
        const { content } = req.body;

        const note = await Note.findById(noteId);

        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        // Check ownership
        if (note.studentId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to update this note' });
        }

        note.content = content || note.content;
        const updatedNote = await note.save();

        res.status(200).json(updatedNote);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a note by ID
// @route   DELETE /api/notes/delete/:noteId
// @access  Private/Student
export const deleteNote = async (req, res) => {
    try {
        const { noteId } = req.params;

        const note = await Note.findById(noteId);

        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        // Check ownership
        if (note.studentId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to delete this note' });
        }

        await note.deleteOne();

        res.status(200).json({ message: 'Note removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
