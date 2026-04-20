import mongoose from 'mongoose';

const studyMaterialSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
        },
        category: {
            type: String,
            required: true,
            enum: ['Core', 'Skill', 'Interview Prep', 'General'],
            default: 'Core'
        },
        subject: {
            type: String,
            required: true,
        },
        url: {
            type: String, // Link to Google Drive, YouTube, external resources
            required: true,
        },
        type: {
            type: String,
            enum: ['pdf', 'video', 'article', 'repository', 'other'],
            default: 'other'
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User', // Faculty or Admin could upload
        }
    },
    {
        timestamps: true,
    }
);

const StudyMaterial = mongoose.model('StudyMaterial', studyMaterialSchema);

export default StudyMaterial;
