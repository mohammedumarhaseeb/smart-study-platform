import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, Activity, AlertTriangle, ShieldAlert, TrendingUp, CheckCircle, Clock, Search, Filter } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const FacultyDashboard = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Student Monitoring Panel state
    const [monStudents, setMonStudents] = useState([]);
    const [monLoading, setMonLoading] = useState(false);
    const [monDept, setMonDept] = useState('');
    const [monYear, setMonYear] = useState('');
    const [monSection, setMonSection] = useState('');
    const [monSearch, setMonSearch] = useState('');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'faculty') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchDashboardData();
        }
    }, [navigate]);

    const fetchDashboardData = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}`,
                },
            };

            const [analyticsRes, usersRes] = await Promise.all([
                api.get('/management/analytics', config).catch(() => ({ data: { totalStudents: 0, totalFaculty: 0, totalStudyHours: 0, averageSystemFocus: 0 } })),
                api.get('/management/users', config).catch(() => ({ data: [] }))
            ]);

            setAnalytics(analyticsRes.data);
            setUsers(usersRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard data', error);
            setLoading(false);
        }
    };

    const fetchMonitoredStudents = useCallback(async (dept, year, section, search) => {
        setMonLoading(true);
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const params = new URLSearchParams();
            if (dept)    params.append('department', dept);
            if (year)    params.append('year', year);
            if (section) params.append('section', section);
            if (search)  params.append('search', search);
            const { data } = await api.get(`/faculty/students?${params.toString()}`, config);
            setMonStudents(data);
        } catch (err) {
            console.error('Error fetching students', err);
        } finally {
            setMonLoading(false);
        }
    }, []);

    // Load all students initially
    useEffect(() => { if (userInfo) fetchMonitoredStudents('', '', '', ''); }, [userInfo, fetchMonitoredStudents]);

    // ── Debounced auto-filter on any filter change (300ms) ──
    const debounceTimer = useRef(null);
    useEffect(() => {
        if (!userInfo) return;
        clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            fetchMonitoredStudents(monDept, monYear, monSection, monSearch);
        }, 300);
        return () => clearTimeout(debounceTimer.current);
    }, [monDept, monYear, monSection, monSearch, userInfo, fetchMonitoredStudents]);

    const handleDeleteUser = async (userId, userName) => {
        if (window.confirm(`Are you sure you want to permanently delete user ${userName}?`)) {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                };
                await api.delete(`/management/users/${userId}`, config);
                setUsers(users.filter(u => u._id !== userId));
            } catch (error) {
                console.error('Error deleting user', error);
                alert(error.response?.data?.message || 'Failed to delete user');
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white">Loading System Data...</div>;

    const studentUsers = users.filter(u => u.role === 'student');
    const facultyUsers = users.filter(u => u.role === 'faculty');

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-2">
                            <Users className="h-6 w-6 text-emerald-400 dark:text-emerald-500" />
                            <span className="font-bold text-xl tracking-tight">Faculty Portal</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <span className="font-medium text-slate-300 hidden sm:block">Prof. {userInfo.name}</span>
                            <div className="flex items-center space-x-3">
                                <ThemeToggle />
                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-full hover:bg-slate-700 dark:hover:bg-slate-800 transition-colors"
                                    title="Log out"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Student Supervision Overview</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Monitor academic progress and identify at-risk students.</p>
                    </div>
                    <button
                        onClick={() => navigate('/classroom-dashboard')}
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 transform hover:-translate-y-1"
                    >
                        <TrendingUp size={20} />
                        Global Classroom Dashboard
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border-l-4 border-blue-500 group hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total Students</p>
                                <p className="text-4xl font-extrabold text-gray-900 dark:text-white mt-2">{analytics?.totalStudents || studentUsers.length}</p>
                            </div>
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                                <Users className="h-6 w-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border-l-4 border-emerald-500 group hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total Faculty</p>
                                <p className="text-4xl font-extrabold text-gray-900 dark:text-white mt-2">{analytics?.totalFaculty || facultyUsers.length}</p>
                            </div>
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
                                <CheckCircle className="h-6 w-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border-l-4 border-purple-500 group hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Platform Study Hrs</p>
                                <p className="text-4xl font-extrabold text-gray-900 dark:text-white mt-2">{analytics?.totalStudyHours || 0}<span className="text-lg text-gray-400">h</span></p>
                            </div>
                            <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                                <Clock className="h-6 w-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border-l-4 border-amber-500 group hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Avg Global Focus</p>
                                <p className="text-4xl font-extrabold text-gray-900 dark:text-white mt-2">{analytics?.averageSystemFocus || '0.0'}<span className="text-lg text-gray-400">/5</span></p>
                            </div>
                            <div className="p-3 bg-amber-50 dark:bg-amber-900/30 rounded-lg text-amber-600 dark:text-amber-400">
                                <TrendingUp className="h-6 w-6" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* User Management Table */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden lg:col-span-2">
                        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gray-50/50 dark:bg-slate-800/50 gap-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                <Users className="h-5 w-5 mr-3 text-indigo-500 dark:text-indigo-400" />
                                User Management Directory
                            </h3>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => navigate('/faculty/assign-module')}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold transition-colors text-sm shadow-sm"
                                >
                                    Assign Modules
                                </button>
                                <button
                                    onClick={() => navigate('/faculty/courses')}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold transition-colors text-sm shadow-sm"
                                >
                                    Manage Courses
                                </button>
                                <button
                                    onClick={() => navigate('/faculty/notes')}
                                    className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold transition-colors text-sm shadow-sm"
                                >
                                    Manage Notes
                                </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Name</th>
                                        <th className="px-6 py-4">Email Address</th>
                                        <th className="px-6 py-4">System Role</th>
                                        <th className="px-6 py-4">Joined Date</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50 text-sm">
                                    {users.map((u) => (
                                        <tr key={u._id} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900 dark:text-white">
                                                {u.name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                                                {u.email}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full border ${u.role === 'faculty' ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30' :
                                                    'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30'
                                                    }`}>
                                                    {u.role.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-slate-400 font-medium">
                                                {new Date(u.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right font-medium">
                                                {u._id !== userInfo._id && (
                                                    <button
                                                        onClick={() => handleDeleteUser(u._id, u.name)}
                                                        className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 px-3 py-1.5 rounded-lg transition-colors border border-red-100 dark:border-red-800/50 text-xs font-bold"
                                                    >
                                                        Delete User
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {users.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-8 text-center text-gray-500 dark:text-slate-400">
                                                No users found in the system.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* ─── STUDENT MONITORING PANEL ─── */}
                <div className="mt-10">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                                <Filter className="w-5 h-5 text-purple-500" />
                                Student Monitoring Panel
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                                <div className="relative lg:col-span-2">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by name or roll no..."
                                        value={monSearch}
                                        onChange={e => setMonSearch(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                                    />
                                </div>
                                <select value={monDept} onChange={e => setMonDept(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none">
                                    <option value="">All Departments</option>
                                    <option value="CSE">CSE</option>
                                    <option value="ECE">ECE</option>
                                    <option value="EEE">EEE</option>
                                    <option value="MECH">MECH</option>
                                    <option value="CIVIL">CIVIL</option>
                                </select>
                                <select value={monYear} onChange={e => setMonYear(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none">
                                    <option value="">All Years</option>
                                    <option value="1">1st Year</option>
                                    <option value="2">2nd Year</option>
                                    <option value="3">3rd Year</option>
                                    <option value="4">4th Year</option>
                                </select>
                                <select value={monSection} onChange={e => setMonSection(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none">
                                    <option value="">All Sections</option>
                                    <option value="A">A</option>
                                    <option value="B">B</option>
                                    <option value="C">C</option>
                                </select>
                            </div>
                        </div>

                        <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50 sticky top-0 z-10 backdrop-blur-sm">
                                    <tr>
                                        <th className="px-6 py-4">Name</th>
                                        <th className="px-6 py-4">Roll No</th>
                                        <th className="px-6 py-4">Department</th>
                                        <th className="px-6 py-4">Year</th>
                                        <th className="px-6 py-4">Section</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50 text-sm">
                                    {monStudents.map(s => (
                                        <tr key={s._id} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-bold text-gray-900 dark:text-white">{s.name}</div>
                                                <div className="text-xs text-gray-500 dark:text-slate-400">{s.email}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{s.rollNo || '—'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{s.department || '—'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{s.year ? `Year ${s.year}` : '—'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{s.section || '—'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <button
                                                    onClick={() => navigate(`/faculty/student/${s._id}`)}
                                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                                                >
                                                    View Progress
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {monStudents.length === 0 && !monLoading && (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-10 text-center text-gray-500 dark:text-slate-400">
                                                No students found. Try adjusting the filters.
                                            </td>
                                        </tr>
                                    )}
                                    {monLoading && (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-10 text-center text-gray-400 dark:text-slate-500">Loading students...</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FacultyDashboard;
