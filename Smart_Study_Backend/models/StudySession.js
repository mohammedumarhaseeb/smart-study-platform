import mongoose from 'mongoose';

const studySessionSchema = mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Student',
        },
        subject: {
            type: String,
            required: true,
        },
        studyDuration: {
            type: Number, // in minutes
            required: true,
        },
        breakDuration: {
            type: Number, // in minutes
            default: 0,
        },
        focusLevel: {
            type: Number, // 1-5 scale
            required: true,
            min: 1,
            max: 5,
        },
        category: {
            type: String,
            enum: ['Core', 'Skill', 'Interview'],
            required: true,
        },
        activityType: {
            type: String,
            enum: ['Reading', 'Coding', 'Revision'],
            default: 'Reading',
        },
        startTime: {
            type: Date,
        },
        endTime: {
            type: Date,
        },
        date: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

const StudySession = mongoose.model('StudySession', studySessionSchema);

export default StudySession;
