import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Student from './models/Student.js';

dotenv.config();

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const email = 'habeebramareddy@gmail.com';
        
        await User.deleteOne({ email });
        
        const user = await User.create({
            name: 'Habeeb',
            email: email,
            password: 'password123',
            role: 'student'
        });

        await Student.create({
            user: user._id,
            branch: 'Computer Science',
            academicYear: 1,
        });

        console.log('Account created! Email: habeebramareddy@gmail.com | Password: password123');
        process.exit();
    } catch(e) { console.error(e); process.exit(1); }
};
seed();
