import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';
import { Lock, ArrowRight } from 'lucide-react';

const ResetPassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;

    useEffect(() => {
        if (!email) {
            navigate('/forgot-password');
        }
    }, [email, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsLoading(true);
        setError('');
        setMessage('');

        try {
            const { data } = await api.post(`/auth/reset-password`, { email, password });

            setMessage('Password reset successful! Logging you in...');

            // Auto login user
            localStorage.setItem('userInfo', JSON.stringify(data));

            setTimeout(() => {
                if (data.role === 'student') navigate('/student-dashboard');
                else navigate('/faculty-dashboard');
            }, 1500);

        } catch (err) {
            setError(err.response?.data?.message || 'Error processing password reset.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!email) return null; // Prevent rendering if redirecting

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-500">
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            {/* Animated Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute -top-40 -left-60 w-[500px] h-[500px] bg-rose-300 dark:bg-rose-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob"></div>
                <div className="absolute top-40 -right-40 w-[400px] h-[400px] bg-teal-300 dark:bg-teal-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob animation-delay-2000"></div>
            </div>

            <div className="relative z-10 w-full max-w-lg p-8">
                <div className="backdrop-blur-xl bg-white/70 dark:bg-white/10 p-10 rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20">

                    <div className="text-center mb-8">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-rose-100 dark:bg-rose-900/40 mb-4 text-rose-500">
                            <Lock className="h-8 w-8" />
                        </div>
                        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2">New Password</h1>
                        <p className="text-slate-500 dark:text-slate-400">Enter a secure new password for your account: <br/><strong className="text-slate-700 dark:text-slate-300">{email}</strong></p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-100 dark:bg-red-500/20 border border-red-200 dark:border-red-500/50 flex text-red-700 dark:text-red-200 text-sm">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="mb-6 p-4 rounded-xl bg-green-100 dark:bg-green-500/20 border border-green-200 dark:border-green-500/50 flex text-green-700 dark:text-green-200 text-sm">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">New Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                                placeholder="••••••••"
                                minLength="6"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Confirm Password</label>
                            <input
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                                placeholder="••••••••"
                                minLength="6"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-3 mt-4 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex justify-center items-center ${isLoading ? 'bg-rose-400 dark:bg-rose-500 cursor-not-allowed' : 'bg-gradient-to-r from-rose-500 to-pink-600 hover:shadow-xl hover:-translate-y-0.5'}`}
                        >
                            {isLoading ? 'Resetting...' : 'Save Password'}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link to="/login" className="text-sm font-semibold text-rose-600 dark:text-rose-400 hover:opacity-80 transition-colors">
                            Return to Sign In
                        </Link>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes blob { 0% { transform: translate(0px, 0px) scale(1); } 33% { transform: translate(30px, -50px) scale(1.1); } 66% { transform: translate(-20px, 20px) scale(0.9); } 100% { transform: translate(0px, 0px) scale(1); } }
                .animate-blob { animation: blob 8s infinite; }
                .animation-delay-2000 { animation-delay: 2s; }
            `}} />
        </div>
    );
};

export default ResetPassword;
