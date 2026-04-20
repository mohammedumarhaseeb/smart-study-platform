import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import User from './models/User.js';

dotenv.config();

const testAuth = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = 'hash_test@smart.study';
        const password = 'password123';

        await User.deleteOne({ email });

        console.log('--- Registering new user ---');
        const user = await User.create({
            name: 'Hash Test',
            email,
            password,
            role: 'student'
        });

        console.log(`Saved User Password Hash: ${user.password}`);

        console.log('\n--- Attempting Login Match ---');
        const foundUser = await User.findOne({ email });
        console.log(`Found User Password Hash: ${foundUser.password}`);

        const isMatch = await bcrypt.compare(password, foundUser.password);
        console.log(`Bcrypt Compare Result: ${isMatch}`);

        // Also test the model method
        const isModelMatch = await foundUser.matchPassword(password);
        console.log(`Model Method Compare Result: ${isModelMatch}`);

        process.exit(isMatch ? 0 : 1);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

testAuth();
