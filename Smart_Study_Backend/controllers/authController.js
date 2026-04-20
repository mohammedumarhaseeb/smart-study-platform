import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import sendEmail from '../utils/sendEmail.js';

// Generate JWT token
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d',
    });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
    const { name, email, password, role, additionalData, rollNo, department, year, section } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    try {
        let existingUser = await User.findOne({ email });

        if (existingUser) {
            if (existingUser.isVerified !== false) {
                return res.status(400).json({ message: 'User already exists' });
            } else {
                // User exists but is unverified. Delete them to allow re-registration.
                await Student.deleteOne({ user: existingUser._id });
                await Faculty.deleteOne({ user: existingUser._id });
                await User.deleteOne({ _id: existingUser._id });
            }
        }

        // Check if rollNo is already taken by someone else
        const newRollNo = rollNo || additionalData?.rollNo;
        if (role === 'student' && newRollNo) {
            const rollNoExists = await User.findOne({ rollNo: newRollNo });
            if (rollNoExists) {
                return res.status(400).json({ message: 'Roll Number already exists' });
            }
        }

        const userData = {
            name,
            email,
            password,
            role,
        };

        if (role === 'student') {
            userData.rollNo = newRollNo;
            userData.department = department || additionalData?.department || additionalData?.branch;
            userData.year = year || additionalData?.year || additionalData?.academicYear?.toString();
            userData.section = section || additionalData?.section;
        }

        const user = await User.create(userData);

        if (user) {
            // Create associated role profile
            if (role === 'student') {
                await Student.create({
                    user: user._id,
                    branch: userData.department,
                    academicYear: parseInt(userData.year) || 1,
                });
            } else if (role === 'faculty' && additionalData) {
                await Faculty.create({
                    user: user._id,
                    department: additionalData.department,
                });
            }

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            user.lastLogin = Date.now();
            await user.save({ validateBeforeSave: false });

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
        next?.(error);
    }
};

// @desc    Forgot Password Request
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
        return res.status(404).json({ message: 'There is no user with that email' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Save OTP to user (10 minutes expiry)
    user.otp = crypto.createHash('sha256').update(otp).digest('hex');
    user.otpExpiry = Date.now() + 10 * 60 * 1000;
    
    await user.save({ validateBeforeSave: false });

    const message = `Your OTP for password reset is: ${otp}\n\nIt is valid for 10 minutes.`;

    try {
        console.log(`[DEV]: Password Reset OTP --> ${otp}`);

        await sendEmail({
            email: user.email,
            subject: 'Password Reset OTP',
            message,
        });

        res.status(200).json({ success: true, message: 'OTP sent to email', testOtp: otp });
    } catch (err) {
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            message: 'Email could not be delivered to SMTP server, but here is your development OTP.',
            testOtp: otp
        });
    }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOTP = async (req, res, next) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ message: 'Please provide email and OTP' });
    }

    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    try {
        const user = await User.findOne({
            email,
            otp: hashedOtp,
            otpExpiry: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        res.status(200).json({ success: true, message: 'OTP verified successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
        next?.(error);
    }
};

// @desc    Reset Password Fulfillment
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user || !user.otp) {
            return res.status(400).json({ message: 'Password reset flow not initiated or invalid' });
        }

        user.password = password;
        user.otp = undefined;
        user.otpExpiry = undefined;

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password reset successful',
            token: generateToken(user._id, user.role),
            role: user.role,
            _id: user._id,
            name: user.name,
            email: user.email
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
        next?.(error);
    }
};

// @desc    Verify Email Registration OTP
// @route   POST /api/auth/verify-email
// @access  Public
export const verifyEmail = async (req, res, next) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ message: 'Please provide email and OTP' });
    }

    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    try {
        const user = await User.findOne({
            email,
            otp: hashedOtp,
            otpExpiry: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();

        res.status(200).json({ success: true, message: 'Verification successful. Now you can login' });
    } catch (error) {
        res.status(500).json({ message: error.message });
        next?.(error);
    }
};
