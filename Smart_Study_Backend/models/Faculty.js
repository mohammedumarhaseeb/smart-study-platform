import mongoose from 'mongoose';

const facultySchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        department: {
            type: String,
            required: true,
        },
        assignedStudents: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Student',
            },
        ],
    },
    {
        timestamps: true,
    }
);

const Faculty = mongoose.model('Faculty', facultySchema);

export default Faculty;
