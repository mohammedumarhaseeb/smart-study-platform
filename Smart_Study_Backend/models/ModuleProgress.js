import mongoose from 'mongoose';

const moduleProgressSchema = mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        moduleId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Module',
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Course',
        },
        videoCompleted: {
            type: Boolean,
            default: false,
        },
        documentCompleted: {
            type: Boolean,
            default: false,
        },
        quizCompleted: {
            type: Boolean,
            default: false,
        },
        quizScore: {
            type: Number,
            default: 0,
        },
        isModuleCompleted: {
            type: Boolean,
            default: false,
        },
        completedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Unique per student + module
moduleProgressSchema.index({ studentId: 1, moduleId: 1 }, { unique: true });

const ModuleProgress = mongoose.model('ModuleProgress', moduleProgressSchema);

export default ModuleProgress;
