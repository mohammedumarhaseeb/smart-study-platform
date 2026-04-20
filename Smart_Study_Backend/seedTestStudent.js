import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Student from './models/Student.js';

dotenv.config();

const seedStudent = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        // Remove existing test student if any
        await User.deleteOne({ email: 'student_test@smart.study' });

        const user = await User.create({
            name: 'Test Student',
            email: 'student_test@smart.study',
            password: 'password123',
            role: 'student'
        });

        // Create Student Profile
        await Student.create({
            user: user._id,
            enrollmentYear: 2024,
            academicYear: 1,
            branch: 'Computer Science',
            department: 'Computer Science'
        });

        console.log('Test student injected successfully! (student_test@smart.study / password123)');
        process.exit();
    } catch (error) {
        console.error('Error seeding student:', error);
        process.exit(1);
    }
};

seedStudent();
