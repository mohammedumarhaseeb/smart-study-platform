import mongoose from 'mongoose';

const academicMarksSchema = mongoose.Schema(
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
        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 8,
        },
        marksObtained: {
            type: Number,
            required: true,
        },
        totalMarks: {
            type: Number,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const AcademicMarks = mongoose.model('AcademicMarks', academicMarksSchema);

export default AcademicMarks;
