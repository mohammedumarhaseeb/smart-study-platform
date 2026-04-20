import mongoose from 'mongoose';

const questionSchema = mongoose.Schema({
    questionText: {
        type: String,
        required: [true, 'Please add the question text'],
    },
    options: {
        type: [String],
        required: [true, 'Please provide options'],
        validate: [v => v.length >= 2, 'At least two options are required'],
    },
    correctAnswer: {
        type: String, // the exact string matching one of the options, or an index. Let's use the exact string.
        required: [true, 'Please provide the correct answer'],
    },
    explanation: {
        type: String, // Optional explanation for the correct answer
    }
});

const quizSchema = mongoose.Schema(
    {
        moduleId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Module',
        },
        title: {
            type: String,
            required: [true, 'Please add a quiz title'],
        },
        questions: [questionSchema],
        passingPercentage: {
            type: Number,
            default: 50, // default passing threshold
        }
    },
    {
        timestamps: true,
    }
);

const Quiz = mongoose.model('Quiz', quizSchema);

export default Quiz;
