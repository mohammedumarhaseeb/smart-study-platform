import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, BookOpen, Clock, Target, TrendingUp, Presentation } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';
import NotificationDropdown from '../components/NotificationDropdown';
import AiChatWidget from '../components/AiChatWidget';
import GamificationWidget from '../components/GamificationWidget';
import StudyMaterialsWidget from '../components/StudyMaterialsWidget';
import AdvancedAnalyticsWidget from '../components/AdvancedAnalyticsWidget';
import GoalsWidget from '../components/GoalsWidget';
import ProgressTrackerWidget from '../components/ProgressTrackerWidget';
import ActivityTrackerWidget from '../components/ActivityTrackerWidget';
// Chart.js components would be imported here

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [readiness, setReadiness] = useState(null);
    const [aiSuggestions, setAiSuggestions] = useState([]);
    const [courses, setCourses] = useState([]);
    const [progressData, setProgressData] = useState(null);
    const [assignedModules, setAssignedModules] = useState([]);
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'student') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchData();
        }
    }, [navigate]);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            
            const [analyticsRes, readinessRes, aiRes, coursesRes] = await Promise.all([
                api.get('/analytics/advanced', config).catch(() => ({ data: { totalEffectiveTime: 0, averageProductivity: 0 } })),
                api.get('/placement/readiness', config).catch(() => ({ data: { readinessScore: 0 } })),
                api.get('/ai/suggestions', config).catch(() => ({ data: { suggestions: ["Keep studying to unlock AI insights!"] } })),
                api.get('/courses', config)
            ]);

            setAnalytics(analyticsRes.data);
            setReadiness(readinessRes.data);
            setAiSuggestions(aiRes.data.suggestions || []);
            setCourses(coursesRes.data);

            // Fetch assigned modules
            const assignmentsRes = await api.get('/assignments/student', config).catch(() => ({ data: [] }));
            setAssignedModules(assignmentsRes.data);

            const user = JSON.parse(localStorage.getItem('userInfo'));
            const progressRes = await api.get(`/progress/${user._id}`, config).catch(() => ({ data: null }));
            if (progressRes.data) {
                setProgressData(progressRes.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleMarkComplete = async (assignmentId) => {
        setUpdatingId(assignmentId);
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.put(`/assignments/${assignmentId}/status`, { status: 'Completed' }, config);
            setAssignedModules(prev => prev.map(a => a._id === assignmentId ? { ...a, status: data.status } : a));
        } catch (err) {
            console.error('Error updating assignment', err);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    if (!userInfo) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            {/* Top Navigation */}
            <nav className="bg-indigo-600 dark:bg-indigo-900 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-2">
                            <BookOpen className="h-6 w-6 text-indigo-100" />
                            <span className="font-bold text-xl tracking-tight">Smart.Study</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <span className="font-medium text-indigo-100 hidden sm:block">Welcome, {userInfo.name}</span>
                            <div className="flex items-center space-x-3">
                                <NotificationDropdown />
                                <ThemeToggle />
                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-full hover:bg-indigo-500 dark:hover:bg-indigo-700 transition-colors"
                                    title="Log out"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">My Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Here is a summary of your academic and placement progress.</p>
                </div>

                {/* Hero Section: My Assignments */}
                <div className="mb-10 bg-gradient-to-br from-indigo-600 to-purple-700 dark:from-indigo-900 dark:to-purple-900 rounded-3xl shadow-xl overflow-hidden text-white relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-10 -mt-20"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-400/20 rounded-full blur-2xl -ml-10 -mb-10"></div>
                    
                    <div className="relative z-10 p-8 sm:p-10 flex flex-col md:flex-row justify-between items-start md:items-center">
                        <div className="mb-6 md:mb-0 max-w-xl">
                            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                                High Priority
                            </span>
                            <h2 className="text-4xl sm:text-5xl font-extrabold mb-4">My Assignments</h2>
                            <p className="text-indigo-100 text-lg sm:text-xl">
                                You have <span className="font-bold text-white">{courses.length}</span> active course{courses.length !== 1 ? 's' : ''} assigned. Continue your learning journey right where you left off.
                            </p>
                        </div>
                        <div className="flex-shrink-0 flex flex-col sm:flex-row gap-4 mt-6 md:mt-0">
                            <button
                                onClick={() => navigate('/classroom-dashboard')}
                                className="px-6 py-3 bg-indigo-800/50 hover:bg-indigo-700/70 border border-indigo-400 text-white font-bold rounded-2xl shadow transition-all flex items-center group"
                            >
                                <TrendingUp className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                                Class Leaderboard
                            </button>
                            <button
                                onClick={() => navigate('/student/courses')}
                                className="px-8 py-4 bg-white text-indigo-700 hover:bg-indigo-50 font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 text-lg flex items-center group"
                            >
                                <BookOpen className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
                                Go to Assignments
                            </button>
                        </div>
                    </div>
                </div>

                {/* Top Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700">
                        <div className="flex items-center">
                            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                                <Clock className="h-6 w-6" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Effective Study Time</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics?.totalEffectiveTime || 0} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">mins</span></p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700">
                        <div className="flex items-center">
                            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400">
                                <Target className="h-6 w-6" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Avg Productivity Score</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics?.averageProductivity || 0}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700 flex justify-between items-center relative overflow-hidden">
                        <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-indigo-50 dark:from-indigo-900/20 to-transparent pointer-events-none"></div>
                        <div className="flex items-center z-10">
                            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400">
                                <Presentation className="h-6 w-6" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Placement Readiness</p>
                                <div className="flex items-baseline">
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{readiness?.readinessScore || 0}</p>
                                    <p className="ml-1 text-sm font-medium text-gray-500 dark:text-gray-400">/ 100</p>
                                </div>
                            </div>
                        </div>
                        {/* Simple circular progress indicator visualization */}
                        <div className="relative h-14 w-14 z-10 hidden sm:block">
                            <svg className="w-full h-full" viewBox="0 0 36 36">
                                <path
                                    className="text-gray-200 dark:text-slate-700"
                                    strokeWidth="3"
                                    stroke="currentColor"
                                    fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path
                                    className="text-indigo-600 dark:text-indigo-400"
                                    strokeWidth="3"
                                    strokeDasharray={`${readiness?.readinessScore || 0}, 100`}
                                    stroke="currentColor"
                                    fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <GoalsWidget />
                    <ProgressTrackerWidget progressData={progressData} />
                </div>

                <div className="mb-8">
                    <ActivityTrackerWidget userId={userInfo._id} />
                </div>

                <div className="mb-8">
                    <GamificationWidget />
                </div>

                <div className="mb-8">
                    <AdvancedAnalyticsWidget />
                </div>

                {/* Assigned Modules Section */}
                <div className="mb-8">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                <BookOpen className="h-5 w-5 mr-3 text-indigo-500" />
                                Assigned Modules
                            </h3>
                            <span className="text-sm font-bold text-gray-400 dark:text-slate-500">{assignedModules.length} assignment{assignedModules.length !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Course</th>
                                        <th className="px-6 py-4">Module</th>
                                        <th className="px-6 py-4">Assigned Date</th>
                                        <th className="px-6 py-4">Deadline</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50 text-sm">
                                    {assignedModules.map((a) => (
                                        <tr key={a._id} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white whitespace-nowrap">{a.courseId?.title || 'N/A'}</td>
                                            <td className="px-6 py-4 text-gray-700 dark:text-gray-300 whitespace-nowrap">{a.moduleId?.title || 'N/A'}</td>
                                            <td className="px-6 py-4 text-gray-500 dark:text-slate-400 whitespace-nowrap">{new Date(a.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-gray-500 dark:text-slate-400 whitespace-nowrap">{a.deadline ? new Date(a.deadline).toLocaleDateString() : '—'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-xs font-bold rounded-full ${
                                                    a.status === 'Completed' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' :
                                                    a.status === 'In Progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' :
                                                    'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300'
                                                }`}>{a.status}</span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {a.status !== 'Completed' && (
                                                    <button
                                                        onClick={() => handleMarkComplete(a._id)}
                                                        disabled={updatingId === a._id}
                                                        className="px-3 py-1.5 text-xs rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold transition-colors"
                                                    >
                                                        {updatingId === a._id ? 'Saving...' : 'Mark Complete'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {assignedModules.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-10 text-center text-gray-500 dark:text-slate-400">
                                                No modules assigned to you yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Dashboards Area */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    {/* Main Resources Area */}
                    <div className="h-full">
                        <StudyMaterialsWidget />
                    </div>

                    {/* Quick Actions / Suggestions */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700 flex flex-col">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">AI Study Assistant</h3>

                        <div className="flex-grow">
                            {aiSuggestions && aiSuggestions.length > 0 ? (
                                <ul className="space-y-4">
                                    {aiSuggestions.map((s, i) => (
                                        <li key={i} className="flex p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-700/30 text-amber-900 dark:text-amber-200 text-sm font-medium shadow-sm">
                                            <span className="mr-3 text-lg">💡</span> {s}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="text-center p-8 text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50 rounded-xl border border-gray-100 dark:border-slate-700">
                                    No suggestions available right now. Keep up the good work!
                                </div>
                            )}
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-slate-700">
                            <h3 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h3>
                            <div className="grid grid-cols-1 gap-4">
                                <button
                                    onClick={() => navigate('/student/timetable')}
                                    className="py-3 px-4 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-800/40 text-indigo-700 dark:text-indigo-300 rounded-xl text-sm font-semibold transition-colors border border-indigo-200 dark:border-indigo-700/50 shadow-sm flex justify-center items-center"
                                >
                                    <span className="mr-2 text-lg">📅</span> Timetable Planner
                                </button>
                                <button
                                    onClick={() => navigate('/student/results')}
                                    className="py-3 px-4 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-800/40 text-amber-700 dark:text-amber-300 rounded-xl text-sm font-semibold transition-colors border border-amber-200 dark:border-amber-700/50 shadow-sm flex justify-center items-center"
                                >
                                    <span className="mr-2 text-lg">🎓</span> Certificates
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <AiChatWidget />
        </div>
    );
};

export default StudentDashboard;
