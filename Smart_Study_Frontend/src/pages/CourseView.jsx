import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, PlayCircle, Lock, LayoutList, Trophy, FileText, Download, BookMarked } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const CourseView = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [course, setCourse] = useState(null);
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [facultyNotes, setFacultyNotes] = useState([]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'student') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchData();
        }
    }, [navigate, courseId]);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };

            const [courseRes, modulesRes, notesRes] = await Promise.all([
                api.get('/courses', config),
                api.get(`/modules/${courseId}/modules`, config),
                api.get(`/faculty-notes/course/${courseId}`, config).catch(() => ({ data: [] }))
            ]);

            const currentCourse = courseRes.data.find(c => c._id === courseId);
            setCourse(currentCourse);
            setModules(modulesRes.data.sort((a, b) => a.order - b.order));
            // Only course-level notes (no moduleId)
            setFacultyNotes((notesRes.data || []).filter(n => !n.moduleId));
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data', error);
            setLoading(false);
        }
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white">Loading Course Contents...</div>;

    if (!course) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white flex-col gap-4">
        <h2 className="text-xl font-bold">Course Not Found</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold" onClick={() => navigate('/student/courses')}>Go Back</button>
    </div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-blue-600 dark:bg-blue-900 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <BookOpen className="h-6 w-6 text-blue-100" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/student-dashboard')}>Learning Portal</span>
                            <span className="text-blue-300 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-blue-100 hidden sm:block cursor-pointer hover:text-white" onClick={() => navigate('/student/courses')}>MY ASSIGNMENT</span>
                            <span className="text-blue-300 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-white hidden md:block max-w-xs truncate">{course.title}</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <ThemeToggle />
                            <button onClick={() => navigate('/student/courses')} className="text-sm font-bold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                                Back
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="mb-10 text-center max-w-3xl mx-auto">
                    <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">{course.title}</h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">{course.description}</p>
                    <div className="flex flex-wrap justify-center gap-4 text-sm font-bold">
                        <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 px-4 py-2 rounded-full border border-blue-200 dark:border-blue-800 flex items-center">
                            <LayoutList className="w-4 h-4 mr-2" /> {modules.length} Modules
                        </span>
                        <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 px-4 py-2 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center">
                            <Trophy className="w-4 h-4 mr-2" /> Progress Tracked
                        </span>
                    </div>
                </div>

                <div className="space-y-6">
                    {modules.map((mod, index) => (
                        <div key={mod._id} className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-xl transition-all duration-300 group">
                            <div className="flex flex-col sm:flex-row">
                                <div className="p-6 sm:w-1/4 bg-gray-50/50 dark:bg-slate-900/30 flex flex-col justify-center items-center text-center border-b sm:border-b-0 sm:border-r border-gray-100 dark:border-slate-700">
                                    <div className="text-4xl font-black text-blue-100 dark:text-blue-900/50 mb-2 font-mono">
                                        {String(index + 1).padStart(2, '0')}
                                    </div>
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">Module</h4>
                                </div>
                                <div className="p-6 sm:w-3/4 flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{mod.title}</h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-6">{mod.description || 'Module content pending...'}</p>
                                    </div>
                                    <div className="flex justify-end mt-4">
                                        <button
                                            onClick={() => navigate(`/student/courses/${courseId}/modules/${mod._id}`)}
                                            className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md transform group-hover:-translate-y-1 w-full sm:w-auto text-center"
                                        >
                                            <PlayCircle className="w-5 h-5 mr-2" /> Start Module
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {modules.length === 0 && (
                        <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700">
                            <Lock className="h-16 w-16 text-gray-300 dark:text-slate-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Curriculum Pending</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">The faculty is currently constructing the modules for this course. Please check back later.</p>
                        </div>
                    )}
                </div>

                {/* ─── Faculty Course-Level Notes ─── */}
                {facultyNotes.length > 0 && (
                    <div className="mt-12">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                                <BookMarked className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">Faculty Notes</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Shared resources &amp; notes for this course</p>
                            </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {facultyNotes.map(note => (
                                <div key={note._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow p-6">
                                    <div className="flex justify-between items-start gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2">
                                                <FileText className="w-4 h-4 text-purple-500 flex-shrink-0" />
                                                <h4 className="font-bold text-gray-900 dark:text-white text-base truncate">{note.title}</h4>
                                            </div>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-4 whitespace-pre-wrap">{note.content}</p>
                                            <p className="text-xs text-gray-400 dark:text-slate-500 mt-3">
                                                By {note.createdBy?.name || 'Faculty'} · {new Date(note.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                const blob = new Blob([`${note.title}\n\n${note.content}`], { type: 'text/plain' });
                                                const url = URL.createObjectURL(blob);
                                                const a = document.createElement('a');
                                                a.href = url;
                                                a.download = `${note.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
                                                a.click();
                                                URL.revokeObjectURL(url);
                                            }}
                                            className="flex-shrink-0 p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors"
                                            title="Download note"
                                        >
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default CourseView;
