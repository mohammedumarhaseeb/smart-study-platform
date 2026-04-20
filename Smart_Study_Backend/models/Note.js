import mongoose from 'mongoose';

const noteSchema = mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Course',
        },
        moduleId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Module',
        },
        content: {
            type: String,
            required: [true, 'Please add some content to your note'],
        }
    },
    {
        timestamps: true,
    }
);

// We might want to ensure a single note per student per module, or allow multiple.
// The objective says: "One student can create multiple notes per module"
// So no unique indexing on student+module is required.

const Note = mongoose.model('Note', noteSchema);

export default Note;
