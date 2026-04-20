
import mongoose from 'mongoose';
import User from './Smart_Study_Backend/models/User.js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: './Smart_Study_Backend/.env' });

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_study');
        const users = await User.find({});
        console.log('--- DATABASE CHECK ---');
        if (users.length === 0) {
            console.log('No users found in database.');
        } else {
            console.log(`Found ${users.length} users:`);
            users.forEach(u => {
                console.log(`- ${u.email} (${u.role}) Verified: ${u.isVerified}`);
            });
        }
        process.exit(0);
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
};

checkUsers();
