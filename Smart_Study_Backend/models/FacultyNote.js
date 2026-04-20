import mongoose from 'mongoose';

const facultyNoteSchema = mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Course',
        },
        // If moduleId is null/absent, this is a course-level note.
        // If moduleId is set, this is a module-level note.
        moduleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Module',
            default: null,
        },
        title: {
            type: String,
            required: [true, 'Please add a title for the note'],
            trim: true,
        },
        content: {
            type: String,
            required: [true, 'Please add content to the note'],
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User', // Must be a Faculty user
        },
    },
    {
        timestamps: true,
    }
);

const FacultyNote = mongoose.model('FacultyNote', facultyNoteSchema);

export default FacultyNote;
