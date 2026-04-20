import mongoose from 'mongoose';

const moduleSchema = mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Course',
        },
        title: {
            type: String,
            required: [true, 'Please add a module title'],
            trim: true,
        },
        description: {
            type: String,
        },
        content: {
            type: String, // Can be text, HTML, or markdown
        },
        videoUrl: {
            type: String,
        },
        documentUrl: {
            type: String, // URL to PDF or external document resource
        },
        resources: [
            {
                title: String,
                url: String,
            }
        ],
        order: {
            type: Number,
            required: true,
        }
    },
    {
        timestamps: true,
    }
);

// Optional: Ensure order is unique per course
// moduleSchema.index({ courseId: 1, order: 1 }, { unique: true });

const Module = mongoose.model('Module', moduleSchema);

export default Module;
