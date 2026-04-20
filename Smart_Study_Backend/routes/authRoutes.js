import express from 'express';
import { registerUser, loginUser, forgotPassword, resetPassword, verifyOTP, verifyEmail } from '../controllers/authController.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', resetPassword);
router.post('/verify-email', verifyEmail);

export default router;
