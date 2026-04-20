import mongoose from 'mongoose';

const goalSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        title: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
            enum: ['daily', 'weekly', 'semester', 'subject'],
            default: 'weekly'
        },
        targetValue: {
            type: Number,
            required: true,
            description: 'Target hours or marks'
        },
        currentValue: {
            type: Number,
            default: 0,
        },
        status: {
            type: String,
            required: true,
            enum: ['active', 'completed', 'failed'],
            default: 'active'
        },
        deadline: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true,
    }
);

const Goal = mongoose.model('Goal', goalSchema);

export default Goal;
