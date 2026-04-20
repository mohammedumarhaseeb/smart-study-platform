import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import User from './models/User.js';

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const adminExists = await User.findOne({ email: 'admin@gmail.com' });

        if (adminExists) {
            console.log('Admin user already exists. Overwriting password to ensure correct hash...');
            adminExists.password = await bcrypt.hash('1234567890', 10);
            await adminExists.save();
            console.log('Successfully updated Admin user! Credentials: admin@gmail.com / 1234567890');
        } else {
            const hashedPassword = await bcrypt.hash('1234567890', 10);
            const admin = new User({
                name: 'System Root',
                email: 'admin@gmail.com',
                password: hashedPassword,
                role: 'admin'
            });
            await admin.save();
            console.log('Successfully injected Admin user! Credentials: admin@gmail.com / 1234567890');
        }

        process.exit();
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();
