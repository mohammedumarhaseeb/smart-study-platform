import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const showUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const users = await User.find({}).select('name email role isVerified createdAt');
        
        console.log('\n--- ALL USERS IN DATABASE ---');
        console.table(users.map(u => ({
            Name: u.name,
            Email: u.email,
            Role: u.role,
            Verified: u.isVerified,
            Password: '[ENCRYPTED BCRYPT HASH]'
        })));
        console.log('-----------------------------\n');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
showUsers();
