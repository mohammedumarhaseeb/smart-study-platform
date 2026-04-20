import mongoose from 'mongoose';

const studentSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        branch: {
            type: String,
            required: true,
        },
        academicYear: {
            type: Number,
            required: true,
            min: 1,
            max: 4,
        },
        assignedFaculty: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Faculty',
        },
    },
    {
        timestamps: true,
    }
);

const Student = mongoose.model('Student', studentSchema);

export default Student;
