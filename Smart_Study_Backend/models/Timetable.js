import mongoose from 'mongoose';

const timetableSchema = mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        subject: {
            type: String,
            required: [true, 'Please add a subject'],
            trim: true,
        },
        day: {
            type: String,
            required: [true, 'Please specify the day of the week'],
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        },
        startTime: {
            type: String,
            required: [true, 'Please specify a start time'],
        },
        endTime: {
            type: String,
            required: [true, 'Please specify an end time'],
        }
    },
    {
        timestamps: true,
    }
);

const Timetable = mongoose.model('Timetable', timetableSchema);

export default Timetable;
