import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle, Clock, Award, AlertTriangle, TrendingUp, User } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const StatusBadge = ({ status }) => {
    const colors = {
        'Good': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        'Average': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
        'Needs Improvement': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    };
    return <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors[status] || colors['Average']}`}>{status}</span>;
};

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm flex items-center gap-4`}>
        <div className={`p-3 rounded-xl ${color}`}><Icon className="w-5 h-5" /></div>
        <div>
            <p className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{label}</p>
            <p className="text-xl font-extrabold text-gray-900 dark:text-white">{value}</p>
        </div>
    </div>
);

const StudentProgressView = () => {
    const { studentId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'faculty') { navigate('/login'); return; }
        fetchProgress();
    }, [studentId]);

    const fetchProgress = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data: res } = await api.get(`/faculty/student-progress/${studentId}`, config);
            setData(res);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load student data.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white text-xl">Loading student data...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-red-500 text-xl">{error}</div>;

    const { student, studyStats, assignmentStats, progress, quizResults, avgAcademicScore, isAtRisk, performanceTag } = data;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300">
            {/* Nav */}
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button onClick={() => navigate('/faculty-dashboard')} className="flex items-center gap-2 hover:text-emerald-400 transition-colors">
                            <ArrowLeft className="w-5 h-5" /> Faculty Dashboard
                        </button>
                        <span className="text-slate-500 font-bold">/</span>
                        <span className="font-semibold text-slate-200">Student Progress</span>
                    </div>
                    <ThemeToggle />
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Student Header */}
                <div className={`mb-8 rounded-2xl p-6 border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${isAtRisk ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700'} shadow-sm`}>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-extrabold">
                            {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{student.name}</h1>
                                <StatusBadge status={performanceTag} />
                                {isAtRisk && (
                                    <span className="flex items-center gap-1 px-3 py-1 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 rounded-full text-xs font-bold">
                                        <AlertTriangle className="w-3 h-3" /> At Risk
                                    </span>
                                )}
                                {student.lastLogin && (Date.now() - new Date(student.lastLogin).getTime() > 7 * 24 * 60 * 60 * 1000) && (
                                    <span className="flex items-center gap-1 px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-bold">
                                        <Clock className="w-3 h-3" /> Inactive
                                    </span>
                                )}
                            </div>
                            <p className="text-gray-500 dark:text-slate-400 mt-1">{student.email}</p>
                            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600 dark:text-slate-300">
                                {student.rollNo && <span>📋 {student.rollNo}</span>}
                                {student.department && <span>🏫 {student.department}</span>}
                                {student.year && <span>📅 Year {student.year}</span>}
                                {student.section && <span>📌 Section {student.section}</span>}
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate(`/faculty/student-view/${studentId}`)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-colors shadow-sm"
                    >
                        <User className="w-4 h-4" /> View Full Activity
                    </button>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                    <StatCard icon={Award} label="Academic Score" value={`${avgAcademicScore}%`} color="bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" />
                    <StatCard icon={CheckCircle} label="Modules Completed" value={`${assignmentStats.completed}/${assignmentStats.total}`} color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" />
                    <StatCard icon={Clock} label="Study Time (mins)" value={studyStats.totalEffectiveTime || 0} color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" />
                    <StatCard icon={TrendingUp} label="Avg Focus Score" value={studyStats.avgFocus || 0} color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Assignment Progress */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-indigo-500" /> Assignment Status
                        </h3>
                        <div className="space-y-3">
                            {[
                                { label: 'Completed', count: assignmentStats.completed, total: assignmentStats.total, color: 'bg-green-500' },
                                { label: 'In Progress', count: assignmentStats.inProgress, total: assignmentStats.total, color: 'bg-blue-500' },
                                { label: 'Not Started', count: assignmentStats.notStarted, total: assignmentStats.total, color: 'bg-gray-400' },
                            ].map(item => (
                                <div key={item.label}>
                                    <div className="flex justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        <span>{item.label}</span>
                                        <span>{item.count}/{item.total}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                                        <div className={`${item.color} h-2 rounded-full transition-all`} style={{ width: item.total > 0 ? `${(item.count / item.total) * 100}%` : '0%' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {assignmentStats.total === 0 && <p className="text-center text-gray-400 dark:text-slate-500 mt-6 text-sm">No modules assigned yet.</p>}
                    </div>

                    {/* Course Progress */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-emerald-500" /> Course Progress
                        </h3>
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                            {progress.map((p) => (
                                <div key={p._id}>
                                    <div className="flex justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        <span className="truncate mr-2">{p.courseId?.title || 'Unknown Course'}</span>
                                        <span className="flex-shrink-0">{p.completionPercentage}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${p.completionPercentage}%` }}></div>
                                    </div>
                                </div>
                            ))}
                            {progress.length === 0 && <p className="text-center text-gray-400 dark:text-slate-500 mt-6 text-sm">No course progress yet.</p>}
                        </div>
                    </div>
                </div>

                {/* Quiz Results */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700">
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg">Quiz Results</h3>
                    </div>
                    <div className="overflow-x-auto max-h-72 overflow-y-auto">
                        <table className="w-full text-left">
                            <thead className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50 sticky top-0">
                                <tr>
                                    <th className="px-6 py-3">Quiz</th>
                                    <th className="px-6 py-3">Course</th>
                                    <th className="px-6 py-3">Score</th>
                                    <th className="px-6 py-3">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50 text-sm">
                                {quizResults.map(q => (
                                    <tr key={q._id} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{q.quizId?.title || 'Quiz'}</td>
                                        <td className="px-6 py-3 text-gray-600 dark:text-gray-300">{q.courseId?.title || '-'}</td>
                                        <td className="px-6 py-3">
                                            <span className={`font-bold ${q.score >= 70 ? 'text-green-600 dark:text-green-400' : q.score >= 40 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                                                {q.score}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-gray-500 dark:text-slate-400">{new Date(q.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                                {quizResults.length === 0 && (
                                    <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400 dark:text-slate-500">No quiz results found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default StudentProgressView;
