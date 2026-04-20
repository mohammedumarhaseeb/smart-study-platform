import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: 'student', rollNo: '', department: '', year: '1', section: 'A',
    });
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError('Please enter a valid email address');
            setIsLoading(false);
            return;
        }

        try {
            const additionalData = formData.role === 'student'
                ? { rollNo: formData.rollNo, department: formData.department, year: formData.year, section: formData.section }
                : { department: formData.department };

            // OTP validation has been temporarily removed per user request
            await api.post('/auth/register', {
                name: formData.name, email: formData.email, password: formData.password, role: formData.role,
                rollNo: formData.rollNo, department: formData.department, year: formData.year, section: formData.section,
                additionalData
            });

            setMessage('Registration successful! Redirecting to login...');
            
            setTimeout(() => {
                navigate('/login');
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed due to connection error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-500 py-12">
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            {/* Animated Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute -top-40 -left-60 w-[500px] h-[500px] bg-indigo-300 dark:bg-indigo-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-50 dark:opacity-30 animate-blob"></div>
                <div className="absolute top-20 -right-40 w-[400px] h-[400px] bg-pink-300 dark:bg-pink-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 dark:opacity-20 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-60 left-1/3 w-[600px] h-[600px] bg-teal-300 dark:bg-teal-500 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 dark:opacity-20 animate-blob animation-delay-4000"></div>
            </div>

            <div className={`relative z-10 w-full max-w-2xl px-6 transition-all duration-500`}>
                <div className="backdrop-blur-xl bg-white/70 dark:bg-white/10 p-10 sm:p-14 rounded-[2rem] shadow-2xl border border-gray-200 dark:border-white/20 transform hover:-translate-y-1 transition-all duration-500">
                    
                    <div className="text-center mb-10">
                        <h2 className="text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-500 via-indigo-500 to-pink-500 dark:from-teal-300 dark:via-indigo-300 dark:to-pink-300 mb-3 tracking-tight">
                            Join the Platform
                        </h2>
                        <p className="text-slate-600 dark:text-slate-300 font-medium tracking-wide">Start analyzing your study patterns today</p>
                    </div>

                    {message && (
                        <div className="mb-8 p-4 rounded-xl bg-teal-100 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/50 flex items-center justify-center gap-3 animate-fade-in text-teal-700 dark:text-teal-200 shadow-inner">
                            <span className="text-sm font-medium">{message}</span>
                        </div>
                    )}

                    {error && (
                        <div className="mb-8 p-4 rounded-xl bg-red-100 dark:bg-red-500/10 border border-red-200 dark:border-red-500/50 flex items-center justify-center gap-3 animate-fade-in text-red-700 dark:text-red-200 shadow-inner">
                            <span className="text-sm font-medium">{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2 relative group">
                                <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Full Name</label>
                                <input type="text" name="name" required onChange={handleChange} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="John Doe" />
                            </div>
                            <div className="space-y-2 relative group">
                                <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Email Address</label>
                                <input type="email" name="email" required onChange={handleChange} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="john@university.edu" />
                            </div>
                        </div>
                        <div className="space-y-2 relative group">
                            <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Password</label>
                            <input type="password" name="password" required onChange={handleChange} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="••••••••" />
                        </div>
                        <div className="space-y-2 relative group">
                            <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Account Role</label>
                            <select name="role" onChange={handleChange} value={formData.role} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                <option value="student">Student</option>
                                <option value="faculty">Faculty</option>
                            </select>
                        </div>

                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 transition-all duration-500 overflow-hidden ${formData.role === 'student' ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 m-0'}`}>
                            {formData.role === 'student' && (
                                <>
                                    <div className="space-y-2 relative group col-span-1 md:col-span-2">
                                        <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Roll Number</label>
                                        <input type="text" name="rollNo" required={formData.role === 'student'} onChange={handleChange} value={formData.rollNo} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. 21CSE1001" />
                                    </div>
                                    <div className="space-y-2 relative group">
                                        <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Department</label>
                                        <select name="department" required={formData.role === 'student'} onChange={handleChange} value={formData.department} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                            <option value="" disabled>Select Department</option>
                                            <option value="CSE">CSE</option>
                                            <option value="ECE">ECE</option>
                                            <option value="EEE">EEE</option>
                                            <option value="MECH">MECH</option>
                                            <option value="CIVIL">CIVIL</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2 relative group">
                                        <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Year</label>
                                        <select name="year" required={formData.role === 'student'} onChange={handleChange} value={formData.year} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                            <option value="1">1st Year</option>
                                            <option value="2">2nd Year</option>
                                            <option value="3">3rd Year</option>
                                            <option value="4">4th Year</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2 relative group col-span-1 md:col-span-2">
                                        <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Section</label>
                                        <select name="section" required={formData.role === 'student'} onChange={handleChange} value={formData.section} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                            <option value="A">A</option>
                                            <option value="B">B</option>
                                            <option value="C">C</option>
                                        </select>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className={`transition-all duration-500 overflow-hidden ${formData.role === 'faculty' ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0 m-0'}`}>
                            {formData.role === 'faculty' && (
                                <div className="space-y-2 relative group">
                                    <label className="text-xs font-bold tracking-widest text-gray-500 dark:text-slate-400 uppercase">Department</label>
                                    <input type="text" name="department" required={formData.role === 'faculty'} onChange={handleChange} className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-800/50 border border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Engineering Dept" />
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-4 mt-8 rounded-xl font-bold text-white shadow-lg transition-all duration-300 transform ${isLoading ? 'bg-indigo-400 dark:bg-indigo-500 cursor-not-allowed opacity-80' : 'bg-gradient-to-r from-teal-500 via-indigo-600 to-pink-600 hover:shadow-xl hover:-translate-y-1'}`}
                        >
                            {isLoading ? 'Processing...' : 'Complete Registration'}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-gray-600 dark:text-slate-400">
                        Already joined us?{' '}
                        <Link to="/login" className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-indigo-600 dark:from-teal-300 dark:to-indigo-300 hover:opacity-80 transition-opacity">
                            Sign in to your account
                        </Link>
                    </p>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes blob { 0% { transform: translate(0px, 0px) scale(1); } 33% { transform: translate(30px, -50px) scale(1.1); } 66% { transform: translate(-20px, 20px) scale(0.9); } 100% { transform: translate(0px, 0px) scale(1); } }
                .animate-blob { animation: blob 8s infinite; }
                .animation-delay-2000 { animation-delay: 2s; }
                .animation-delay-4000 { animation-delay: 4s; }
                @keyframes fade-in { 0% { opacity: 0; transform: translateY(-5px); } 100% { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
            `}} />
        </div>
    );
};

export default Register;
