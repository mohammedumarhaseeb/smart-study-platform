import mongoose from 'mongoose';

const badgeSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        name: {
            type: String,
            required: true,
            enum: ['Consistency King', 'Deep Focus Master', 'Placement Ready', 'First Goal Met', 'Night Owl'],
        },
        description: {
            type: String,
            required: true,
        },
        icon: {
            type: String,
            required: true,
            default: 'Trophy'
        },
        earnedAt: {
            type: Date,
            default: Date.now,
        }
    },
    {
        timestamps: true,
    }
);

const Badge = mongoose.model('Badge', badgeSchema);

export default Badge;
