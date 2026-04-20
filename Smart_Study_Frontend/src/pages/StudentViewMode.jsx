import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Eye, FileText, Calendar, Clock, Award } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const SectionCard = ({ title, icon: Icon, iconColor, children }) => (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 flex items-center gap-2">
            <Icon className={`w-5 h-5 ${iconColor}`} />
            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{title}</h3>
        </div>
        <div className="p-6">{children}</div>
    </div>
);

const StudentViewMode = () => {
    const { studentId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'faculty') { navigate('/login'); return; }
        fetchFullData();
    }, [studentId]);

    const fetchFullData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data: res } = await api.get(`/faculty/student-full-data/${studentId}`, config);
            setData(res);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load student data.');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: Eye },
        { id: 'sessions', label: 'Study Sessions', icon: Clock },
        { id: 'assignments', label: 'Assignments', icon: BookOpen },
        { id: 'quizzes', label: 'Quizzes', icon: Award },
        { id: 'notes', label: 'Notes', icon: FileText },
        { id: 'timetable', label: 'Timetable', icon: Calendar },
    ];

    if (loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white text-xl">Loading student activity...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-red-500 text-xl">{error}</div>;

    const { studentDetails: student, studySessions, notes, timetable, assignments, quizResults, progress, academicMarks, placementScore } = data;

    const totalStudyTime = studySessions.reduce((acc, s) => acc + (s.studyDuration - s.breakDuration), 0);
    const completedAssignments = assignments.filter(a => a.status === 'Completed').length;
    const avgQuizScore = quizResults.length > 0
        ? (quizResults.reduce((acc, q) => acc + (q.score || 0), 0) / quizResults.length).toFixed(1)
        : 0;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300">
            {/* Read-Only Banner */}
            <div className="bg-amber-500 text-white text-center py-2 text-sm font-bold tracking-wide flex items-center justify-center gap-2">
                <Eye className="w-4 h-4" /> READ-ONLY MODE — Faculty View of Student Dashboard
            </div>

            {/* Nav */}
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button onClick={() => navigate(`/faculty/student/${studentId}`)} className="flex items-center gap-2 hover:text-emerald-400 transition-colors">
                            <ArrowLeft className="w-5 h-5" /> Progress Summary
                        </button>
                        <span className="text-slate-500 font-bold">/</span>
                        <span className="font-semibold text-slate-200">Full Activity View</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-300 hidden sm:block">Viewing: <span className="font-bold text-white">{student.name}</span></span>
                        <ThemeToggle />
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Student Info Header */}
                <div className="mb-6 bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-xl">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-2xl font-extrabold">
                                {student.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h1 className="text-2xl font-extrabold">{student.name}</h1>
                                <p className="text-indigo-200 text-sm">{student.email}</p>
                                <div className="flex flex-wrap gap-3 mt-1 text-sm text-indigo-100">
                                    {student.rollNo && <span>📋 {student.rollNo}</span>}
                                    {student.department && <span>🏫 {student.department}</span>}
                                    {student.year && <span>📅 Year {student.year}</span>}
                                    {student.section && <span>📌 Sec {student.section}</span>}
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                            <div className="bg-white/10 rounded-xl p-3">
                                <p className="text-2xl font-extrabold">{studySessions.length}</p>
                                <p className="text-xs text-indigo-200">Sessions</p>
                            </div>
                            <div className="bg-white/10 rounded-xl p-3">
                                <p className="text-2xl font-extrabold">{completedAssignments}</p>
                                <p className="text-xs text-indigo-200">Completed</p>
                            </div>
                            <div className="bg-white/10 rounded-xl p-3">
                                <p className="text-2xl font-extrabold">{avgQuizScore}</p>
                                <p className="text-xs text-indigo-200">Avg Quiz %</p>
                            </div>
                            <div className="bg-white/10 rounded-xl p-3">
                                <p className="text-2xl font-extrabold">{placementScore}</p>
                                <p className="text-xs text-indigo-200">Placement %</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 mb-6 bg-white dark:bg-slate-800 p-2 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'}`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <SectionCard title="Course Progress" icon={BookOpen} iconColor="text-emerald-500">
                            <div className="space-y-4">
                                {progress.map(p => (
                                    <div key={p._id}>
                                        <div className="flex justify-between text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            <span className="truncate mr-2">{p.courseId?.title || 'Course'}</span>
                                            <span>{p.completionPercentage}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                                            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${p.completionPercentage}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                                {progress.length === 0 && <p className="text-sm text-gray-400 dark:text-slate-500 text-center py-4">No progress data.</p>}
                            </div>
                        </SectionCard>
                        <SectionCard title="Academic Marks" icon={Award} iconColor="text-amber-500">
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {academicMarks.map(m => (
                                    <div key={m._id} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700 last:border-0">
                                        <div>
                                            <p className="font-medium text-sm text-gray-900 dark:text-white">{m.subject || `Semester ${m.semester}`}</p>
                                            <p className="text-xs text-gray-400 dark:text-slate-500">Sem {m.semester}</p>
                                        </div>
                                        <span className={`font-bold text-sm ${(m.marksObtained / m.totalMarks) * 100 >= 60 ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                                            {m.marksObtained}/{m.totalMarks}
                                        </span>
                                    </div>
                                ))}
                                {academicMarks.length === 0 && <p className="text-sm text-gray-400 dark:text-slate-500 text-center py-4">No academic marks.</p>}
                            </div>
                        </SectionCard>
                    </div>
                )}

                {activeTab === 'sessions' && (
                    <SectionCard title="Study Sessions" icon={Clock} iconColor="text-blue-500">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50">
                                    <tr>
                                        <th className="px-4 py-3">Subject</th>
                                        <th className="px-4 py-3">Study (min)</th>
                                        <th className="px-4 py-3">Break (min)</th>
                                        <th className="px-4 py-3">Focus</th>
                                        <th className="px-4 py-3">Category</th>
                                        <th className="px-4 py-3">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                    {studySessions.map(s => (
                                        <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{s.subject || '-'}</td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{s.studyDuration}</td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{s.breakDuration}</td>
                                            <td className="px-4 py-3"><span className="font-bold text-indigo-600 dark:text-indigo-400">{s.focusLevel}/5</span></td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{s.category || '-'}</td>
                                            <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                    {studySessions.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400 dark:text-slate-500">No study sessions recorded.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </SectionCard>
                )}

                {activeTab === 'assignments' && (
                    <SectionCard title="Assigned Modules" icon={BookOpen} iconColor="text-indigo-500">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50">
                                    <tr>
                                        <th className="px-4 py-3">Course</th>
                                        <th className="px-4 py-3">Module</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Assigned</th>
                                        <th className="px-4 py-3">Deadline</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                    {assignments.map(a => (
                                        <tr key={a._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{a.courseId?.title || '-'}</td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{a.moduleId?.title || '-'}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${a.status === 'Completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : a.status === 'In Progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-400'}`}>{a.status}</span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{new Date(a.createdAt).toLocaleDateString()}</td>
                                            <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{a.deadline ? new Date(a.deadline).toLocaleDateString() : '—'}</td>
                                        </tr>
                                    ))}
                                    {assignments.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400 dark:text-slate-500">No assignments found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </SectionCard>
                )}

                {activeTab === 'quizzes' && (
                    <SectionCard title="Quiz Attempts" icon={Award} iconColor="text-yellow-500">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50">
                                    <tr>
                                        <th className="px-4 py-3">Quiz</th>
                                        <th className="px-4 py-3">Course</th>
                                        <th className="px-4 py-3">Score</th>
                                        <th className="px-4 py-3">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                    {quizResults.map(q => (
                                        <tr key={q._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{q.quizId?.title || 'Quiz'}</td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{q.courseId?.title || '-'}</td>
                                            <td className="px-4 py-3"><span className={`font-bold ${q.score >= 70 ? 'text-green-600 dark:text-green-400' : q.score >= 40 ? 'text-yellow-500' : 'text-red-500'}`}>{q.score}%</span></td>
                                            <td className="px-4 py-3 text-gray-500 dark:text-slate-400">{new Date(q.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                    {quizResults.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400 dark:text-slate-500">No quiz attempts found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </SectionCard>
                )}

                {activeTab === 'notes' && (
                    <SectionCard title="Student Notes" icon={FileText} iconColor="text-purple-500">
                        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                            {notes.map(n => (
                                <div key={n._id} className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/30">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="text-xs font-bold text-purple-600 dark:text-purple-400">{n.courseId?.title} — {n.moduleId?.title}</p>
                                        </div>
                                        <span className="text-xs text-gray-400 dark:text-slate-500">{new Date(n.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">{n.content}</p>
                                </div>
                            ))}
                            {notes.length === 0 && <p className="text-center text-sm text-gray-400 dark:text-slate-500 py-8">No notes created by this student.</p>}
                        </div>
                    </SectionCard>
                )}

                {activeTab === 'timetable' && (
                    <SectionCard title="Timetable Entries" icon={Calendar} iconColor="text-teal-500">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs font-bold uppercase text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/50">
                                    <tr><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Day</th><th className="px-4 py-3">Time</th></tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                    {timetable.map(t => (
                                        <tr key={t._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{t.subject || '-'}</td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{t.day || '-'}</td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{t.startTime && t.endTime ? `${t.startTime} – ${t.endTime}` : '-'}</td>
                                        </tr>
                                    ))}
                                    {timetable.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-400 dark:text-slate-500">No timetable entries found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </SectionCard>
                )}
            </main>
        </div>
    );
};

export default StudentViewMode;
