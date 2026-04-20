import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';
import { Mail, ArrowRight, CheckCircle2, KeyRound } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState(1); // 1: Email Input, 2: OTP Input
    const navigate = useNavigate();

    const handleRequestOTP = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Please enter a valid email address');
            setIsLoading(false);
            return;
        }

        try {
            const { data } = await api.post('/auth/forgot-password', { email });
            setStep(2);
            setMessage(data.message || 'OTP sent successfully. Please check your email.');
            // For development, we log or display the OTP if SMTP is off
            if (data.testOtp) {
                console.log('OTP (Development):', data.testOtp);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Email not registered or error sending OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');

        try {
            const { data } = await api.post('/auth/verify-otp', { email, otp });
            setMessage('OTP verified successfully! Redirecting...');
            
            // Redirect to password reset with email in state
            setTimeout(() => {
                navigate('/reset-password', { state: { email } });
            }, 1000);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid or expired OTP');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-500">
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            {/* Animated Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-1/4 -left-40 w-96 h-96 bg-teal-300 dark:bg-teal-600 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob"></div>
                <div className="absolute top-1/3 -right-40 w-96 h-96 bg-indigo-300 dark:bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-40 left-1/2 w-96 h-96 bg-pink-300 dark:bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000"></div>
            </div>

            <div className="relative z-10 w-full max-w-lg p-8">
                <div className="backdrop-blur-xl bg-white/70 dark:bg-white/10 p-10 rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20">

                    {step === 1 ? (
                        <>
                            <div className="text-center mb-8">
                                <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2">Reset Password</h1>
                                <p className="text-slate-500 dark:text-slate-400">Enter your email and we'll send you an OTP to reset your password.</p>
                            </div>

                            {error && (
                                <div className="mb-6 p-4 rounded-xl bg-red-100 dark:bg-red-500/20 border border-red-200 dark:border-red-500/50 flex items-center gap-3 text-red-700 dark:text-red-200 z-50">
                                    <span className="text-sm font-medium">{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleRequestOTP} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Email Address</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                            <Mail className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-11 pr-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="you@university.edu"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`w-full py-3 mt-4 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex justify-center items-center ${isLoading ? 'bg-indigo-400 dark:bg-indigo-500 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:shadow-xl hover:-translate-y-0.5'}`}
                                >
                                    {isLoading ? 'Sending...' : (
                                        <>Send OTP <ArrowRight className="ml-2 h-5 w-5" /></>
                                    )}
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            <div className="text-center py-4 mb-4">
                                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/40 mb-4">
                                    <CheckCircle2 className="h-10 w-10 text-green-500 dark:text-green-400" />
                                </div>
                                <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2">Check your email</h1>
                                <p className="text-slate-500 dark:text-slate-400 px-4">{message}</p>
                            </div>

                            {error && (
                                <div className="mb-6 p-4 rounded-xl bg-red-100 dark:bg-red-500/20 border border-red-200 dark:border-red-500/50 flex items-center gap-3 text-red-700 dark:text-red-200 z-50">
                                    <span className="text-sm font-medium">{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleVerifyOTP} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Enter 6-Digit OTP</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                            <KeyRound className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            maxLength="6"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} // Numeric only
                                            className="w-full pl-11 pr-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 tracking-widest text-center text-lg font-bold"
                                            placeholder="123456"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`w-full py-3 mt-4 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex justify-center items-center ${isLoading ? 'bg-indigo-400 dark:bg-indigo-500 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:shadow-xl hover:-translate-y-0.5'}`}
                                >
                                    {isLoading ? 'Verifying...' : 'Verify OTP'}
                                </button>
                            </form>
                            <p className="text-center mt-6 text-sm text-slate-500 dark:text-slate-400">
                                <button type="button" onClick={() => setStep(1)} className="hover:text-indigo-600 dark:hover:text-indigo-400 underline">Change Email</button>
                            </p>
                        </>
                    )}

                    <div className="mt-8 text-center">
                        <Link to="/login" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors">
                            Back to Sign In
                        </Link>
                    </div>
                </div>
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes blob { 0% { transform: translate(0px, 0px) scale(1); } 33% { transform: translate(30px, -50px) scale(1.1); } 66% { transform: translate(-20px, 20px) scale(0.9); } 100% { transform: translate(0px, 0px) scale(1); } }
                .animate-blob { animation: blob 8s infinite; }
                .animation-delay-2000 { animation-delay: 2s; }
                .animation-delay-4000 { animation-delay: 4s; }
            `}} />
        </div>
    );
};

export default ForgotPassword;
