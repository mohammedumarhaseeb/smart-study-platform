import mongoose from 'mongoose';

const assignmentSchema = mongoose.Schema(
    {
        studentId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        facultyId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        courseId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Course' },
        moduleId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Module' },
        status: { type: String, enum: ['Not Started', 'In Progress', 'Completed'], default: 'Not Started' },
        deadline: { type: Date }
    },
    {
        timestamps: true,
    }
);

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;
