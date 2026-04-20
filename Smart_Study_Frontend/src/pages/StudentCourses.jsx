import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle, Clock } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const StudentCourses = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'student') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchCourses();
        }
    }, [navigate]);

    const fetchCourses = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get('/courses', config); // Filters out non-assigned server-side
            setCourses(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching courses', error);
            setLoading(false);
        }
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 dark:text-white">Loading Curriculum...</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-blue-600 dark:bg-blue-900 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <BookOpen className="h-6 w-6 text-blue-100" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/student-dashboard')}>Learning Portal</span>
                            <span className="text-blue-300 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-white hidden sm:block">MY ASSIGNMENT</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <ThemeToggle />
                            <button onClick={() => navigate('/student-dashboard')} className="text-sm font-bold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                                Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">MY ASSIGNMENT</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Select a course to interact with its modules and take evaluations.</p>
                </div>

                {courses.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-12 text-center">
                        <CheckCircle className="h-16 w-16 text-emerald-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">You're all caught up!</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-2">No courses are currently assigned to you. Contact your faculty advisor to enroll in new subjects.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map(course => (
                            <div key={course._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-lg transition-all group flex flex-col">
                                <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                                    <div className="absolute top-4 left-4 right-4 flex justify-between items-start text-white text-sm font-bold">
                                        <span className="bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full text-xs">Assigned</span>
                                        {course.deadline && (
                                            <span className="bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full text-xs flex items-center">
                                                <Clock className="w-3 h-3 mr-1" />
                                                {new Date(course.deadline).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                    <BookOpen className="absolute -bottom-6 -right-6 text-white/10 w-32 h-32 transform -rotate-12" />
                                </div>
                                <div className="p-6 flex-grow flex flex-col">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{course.title}</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 flex-grow">{course.description}</p>

                                    <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-1.5 mb-4">
                                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '0%' }}></div>
                                    </div>
                                    <div className="flex justify-between items-center text-xs font-bold text-gray-500 dark:text-gray-400 mb-6 uppercase tracking-wider">
                                        <span>Progress: 0%</span>
                                        <span>Status: Started</span>
                                    </div>

                                    <button
                                        onClick={() => navigate(`/student/courses/${course._id}`)}
                                        className="w-full bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold py-3 rounded-xl transition-colors border border-blue-100 dark:border-blue-800/30 font-medium tracking-wide"
                                    >
                                        Enter Course Space →
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default StudentCourses;
