import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BookOpen, Plus, Pencil, Trash2, X, Save, FileText,
    ChevronDown, LogOut, Layers, BookMarked
} from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

/* ─── Modal Component ─────────────────────────────────────────────────────── */
const NoteModal = ({ mode, initial, courses, onSave, onClose }) => {
    const [courseId, setCourseId] = useState(initial?.courseId || '');
    const [moduleId, setModuleId] = useState(initial?.moduleId?._id || initial?.moduleId || '');
    const [title, setTitle] = useState(initial?.title || '');
    const [content, setContent] = useState(initial?.content || '');
    const [modules, setModules] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (courseId) fetchModules(courseId);
        else setModules([]);
    }, [courseId]);

    const fetchModules = async (cid) => {
        try {
            const { data } = await api.get(`/modules/${cid}/modules`);
            setModules(data.sort((a, b) => a.order - b.order));
        } catch {
            setModules([]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!courseId || !title.trim() || !content.trim()) {
            setError('Please fill all required fields.');
            return;
        }
        setSaving(true);
        setError('');
        await onSave({ courseId, moduleId: moduleId || null, title, content });
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-slate-700">
                {/* Modal Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-slate-700">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-500" />
                        {mode === 'add' ? 'Add New Note' : 'Edit Note'}
                    </h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Course */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                            Course <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <select
                                value={courseId}
                                onChange={e => { setCourseId(e.target.value); setModuleId(''); }}
                                disabled={mode === 'edit'}
                                className="w-full pl-3 pr-8 py-2.5 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none disabled:opacity-60"
                            >
                                <option value="">Select a course…</option>
                                {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Module (optional) */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                            Module <span className="text-gray-400 font-normal">(leave blank for course-level note)</span>
                        </label>
                        <div className="relative">
                            <select
                                value={moduleId}
                                onChange={e => setModuleId(e.target.value)}
                                disabled={!courseId}
                                className="w-full pl-3 pr-8 py-2.5 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none disabled:opacity-50"
                            >
                                <option value="">Course-level (no specific module)</option>
                                {modules.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Key Concepts of Chapter 3"
                            maxLength={120}
                            className="w-full px-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                            Note Content <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            placeholder="Write detailed notes, key points, formulas, topics to study, etc."
                            rows={6}
                            className="w-full px-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-y"
                        />
                    </div>

                    {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold shadow-sm transition-colors">
                            <Save className="w-4 h-4" />
                            {saving ? 'Saving…' : 'Save Note'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/* ─── Main FacultyNotes Page ─────────────────────────────────────────────── */
const FacultyNotes = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState(null); // null | { mode: 'add'|'edit', initial: {} }
    const [feedback, setFeedback] = useState('');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'faculty') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchCourses();
        }
    }, [navigate]);

    const fetchCourses = async () => {
        try {
            const { data } = await api.get('/courses');
            setCourses(data);
        } catch {
            setCourses([]);
        }
    };

    const fetchNotes = async (courseId) => {
        if (!courseId) { setNotes([]); return; }
        setLoading(true);
        try {
            const { data } = await api.get(`/faculty-notes/course/${courseId}`);
            setNotes(data);
        } catch {
            setNotes([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCourseChange = (cid) => {
        setSelectedCourse(cid);
        fetchNotes(cid);
    };

    const showFeedback = (msg) => {
        setFeedback(msg);
        setTimeout(() => setFeedback(''), 3500);
    };

    const handleSave = async ({ courseId, moduleId, title, content }) => {
        try {
            if (modal.mode === 'add') {
                await api.post('/faculty-notes/create', { courseId, moduleId, title, content });
                showFeedback('✓ Note added successfully!');
            } else {
                await api.put(`/faculty-notes/update/${modal.initial._id}`, { title, content });
                showFeedback('✓ Note updated successfully!');
            }
            setModal(null);
            fetchNotes(selectedCourse);
        } catch (err) {
            showFeedback('✗ ' + (err.response?.data?.message || 'Failed to save note.'));
        }
    };

    const handleDelete = async (noteId) => {
        if (!window.confirm('Are you sure you want to delete this note? Students will lose access to it.')) return;
        try {
            await api.delete(`/faculty-notes/delete/${noteId}`);
            showFeedback('✓ Note deleted.');
            fetchNotes(selectedCourse);
        } catch {
            showFeedback('✗ Failed to delete note.');
        }
    };

    // Group notes by module
    const courseNotes = notes.filter(n => !n.moduleId);
    const moduleNotes = notes.filter(n => !!n.moduleId);
    const groupedByModule = moduleNotes.reduce((acc, note) => {
        const key = note.moduleId?._id || note.moduleId;
        const label = note.moduleId?.title || 'Unknown Module';
        if (!acc[key]) acc[key] = { label, notes: [] };
        acc[key].notes.push(note);
        return acc;
    }, {});

    const NoteCard = ({ n }) => (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow p-5 group">
            <div className="flex justify-between items-start gap-3">
                <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 dark:text-white text-base mb-1 truncate">{n.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 whitespace-pre-wrap">{n.content}</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-3">
                        {new Date(n.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                </div>
                <div className="flex gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => setModal({ mode: 'edit', initial: n })}
                        className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
                        title="Edit note"
                    >
                        <Pencil className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => handleDelete(n._id)}
                        className="p-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                        title="Delete note"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            {/* Navbar */}
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <BookOpen className="h-6 w-6 text-emerald-400" />
                            <span className="font-bold text-xl tracking-tight">Faculty Notes</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-slate-300 hidden sm:block text-sm font-medium">Prof. {userInfo?.name}</span>
                            <ThemeToggle />
                            <button
                                onClick={() => navigate('/faculty-dashboard')}
                                className="flex items-center gap-2 text-sm font-semibold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
                            >
                                <LogOut className="w-4 h-4" /> Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {/* Page Header */}
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Manage Course Notes</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                            Create and share notes with your students – per module or for the entire course.
                        </p>
                    </div>
                    <button
                        onClick={() => selectedCourse
                            ? setModal({ mode: 'add', initial: {} })
                            : showFeedback('Please select a course first.')}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md transition-all transform hover:-translate-y-0.5"
                    >
                        <Plus className="w-4 h-4" /> Add Note
                    </button>
                </div>

                {/* Course Selector */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-5 mb-8">
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                        Select Course to Manage Notes
                    </label>
                    <div className="relative max-w-sm">
                        <select
                            value={selectedCourse}
                            onChange={e => handleCourseChange(e.target.value)}
                            className="w-full pl-3 pr-8 py-2.5 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none"
                        >
                            <option value="">— Choose a course —</option>
                            {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                {/* Feedback Banner */}
                {feedback && (
                    <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold ${feedback.startsWith('✓')
                        ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-700'
                        : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-700'}`}>
                        {feedback}
                    </div>
                )}

                {/* Notes Area */}
                {!selectedCourse && (
                    <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700">
                        <Layers className="w-14 h-14 text-gray-200 dark:text-slate-600 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-gray-500 dark:text-slate-400">Select a course above to view and manage notes</h3>
                    </div>
                )}

                {selectedCourse && loading && (
                    <div className="text-center py-20 text-gray-400 dark:text-slate-500">Loading notes…</div>
                )}

                {selectedCourse && !loading && notes.length === 0 && (
                    <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700">
                        <BookMarked className="w-14 h-14 text-gray-200 dark:text-slate-600 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-gray-500 dark:text-slate-400">No notes yet for this course</h3>
                        <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">Click "Add Note" to create the first one.</p>
                    </div>
                )}

                {selectedCourse && !loading && notes.length > 0 && (
                    <div className="space-y-10">
                        {/* Course-Level Notes */}
                        {courseNotes.length > 0 && (
                            <section>
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-full border border-purple-200 dark:border-purple-700">
                                        <BookOpen className="w-3.5 h-3.5" /> Course-Level Notes
                                    </span>
                                    <span className="text-sm text-gray-400 dark:text-slate-500">{courseNotes.length} note{courseNotes.length > 1 ? 's' : ''}</span>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {courseNotes.map(n => <NoteCard key={n._id} n={n} />)}
                                </div>
                            </section>
                        )}

                        {/* Module-Level Notes grouped by Module */}
                        {Object.entries(groupedByModule).map(([modId, { label, notes: modNotes }]) => (
                            <section key={modId}>
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-full border border-indigo-200 dark:border-indigo-700">
                                        <Layers className="w-3.5 h-3.5" /> {label}
                                    </span>
                                    <span className="text-sm text-gray-400 dark:text-slate-500">{modNotes.length} note{modNotes.length > 1 ? 's' : ''}</span>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {modNotes.map(n => <NoteCard key={n._id} n={n} />)}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </main>

            {/* Add / Edit Modal */}
            {modal && (
                <NoteModal
                    mode={modal.mode}
                    initial={modal.mode === 'add'
                        ? { courseId: selectedCourse }
                        : modal.initial}
                    courses={courses}
                    onSave={handleSave}
                    onClose={() => setModal(null)}
                />
            )}
        </div>
    );
};

export default FacultyNotes;
