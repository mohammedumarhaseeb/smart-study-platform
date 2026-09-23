import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    BookOpen, Trophy, CheckCircle, Video, Play, Save, Trash2,
    FileText, Download, BookMarked, Lock, ExternalLink, ChevronRight,
    AlertCircle, Eye,
} from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

/* ─── Step Tracker ──────────────────────────────────────────────── */
const StepTracker = ({ steps }) => (
    <div className="flex items-center justify-center gap-0 flex-wrap">
        {steps.map((step, i) => (
            <div key={step.id} className="flex items-center">
                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-bold text-sm transition-all ${
                    step.done
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 ring-2 ring-emerald-400/40'
                        : step.active
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 ring-2 ring-indigo-400/40'
                        : 'bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500'
                }`}>
                    {step.done
                        ? <CheckCircle className="w-4 h-4" />
                        : step.active
                        ? <step.Icon className="w-4 h-4" />
                        : <Lock className="w-4 h-4" />}
                    {step.label}
                </div>
                {i < steps.length - 1 && (
                    <ChevronRight className={`w-5 h-5 mx-1 flex-shrink-0 ${
                        step.done ? 'text-emerald-400' : 'text-gray-300 dark:text-slate-600'
                    }`} />
                )}
            </div>
        ))}
    </div>
);

/* ─── Locked Overlay ────────────────────────────────────────────── */
const LockedCard = ({ message }) => (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <div className="w-14 h-14 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
            <Lock className="w-7 h-7 text-gray-400 dark:text-slate-500" />
        </div>
        <p className="font-bold text-gray-500 dark:text-slate-400">{message}</p>
    </div>
);

const isValidUrl = (url) => {
    if (!url) return false;
    const clean = url.trim().toLowerCase();
    return clean !== '' && clean !== 'undefined' && clean !== 'null';
};

const resolveAssetUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const backendOrigin = window.location.hostname === 'localhost' ? 'http://localhost:5000' : window.location.origin;
    return `${backendOrigin}${url}`;
};

/* ════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════════════ */
const StudentModuleContentView = () => {
    const { courseId, moduleId } = useParams();
    const navigate = useNavigate();

    const [userInfo, setUserInfo]           = useState(null);
    const [course, setCourse]               = useState(null);
    const [moduleContent, setModuleContent] = useState(null);
    const [loading, setLoading]             = useState(true);
    const [note, setNote]                   = useState('');
    const [noteId, setNoteId]               = useState(null);
    const [isSaving, setIsSaving]           = useState(false);
    const [noteMessage, setNoteMessage]     = useState('');
    const [facultyNotes, setFacultyNotes]   = useState([]);

    // Step progress state
    const [progress, setProgress] = useState({
        videoCompleted: false,
        documentCompleted: false,
        quizCompleted: false,
        isModuleCompleted: false,
    });
    const [markingVideo, setMarkingVideo]   = useState(false);
    const [markingDoc, setMarkingDoc]       = useState(false);
    const [actionMsg, setActionMsg]         = useState('');

    // Video time tracking (for non-YouTube)
    const videoRef = useRef(null);
    const [videoWatchPercent, setVideoWatchPercent] = useState(0);

    // ── Video helpers ──
    const getYouTubeEmbedUrl = (url) => {
        if (!isValidUrl(url)) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match  = url.match(regExp);
        return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?enablejsapi=1` : null;
    };

    // ── Derive step config ──
    const hasVideo    = isValidUrl(moduleContent?.videoUrl);
    const hasDocument = isValidUrl(moduleContent?.documentUrl);
    const isYoutube   = hasVideo && !!getYouTubeEmbedUrl(moduleContent?.videoUrl);

    // ── getConfig ──
    const getConfig = useCallback(() => {
        const u = JSON.parse(localStorage.getItem('userInfo'));
        return { headers: { Authorization: `Bearer ${u.token}` } };
    }, []);

    // ── Fetch all data ──
    const fetchData = useCallback(async () => {
        try {
            const user = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            const [courseRes, modulesRes, noteRes, facultyNotesRes, progressRes] = await Promise.all([
                api.get('/courses', config),
                api.get(`/modules/${courseId}/modules`, config),
                api.get(`/notes/${user._id}/${moduleId}`, config).catch(() => ({ data: [] })),
                api.get(`/faculty-notes/module/${moduleId}`, config).catch(() => ({ data: [] })),
                api.get(`/progress/module/${moduleId}`, config).catch(() => ({ data: {} })),
            ]);

            const currentCourse  = courseRes.data.find(c => c._id === courseId);
            const currentModule  = modulesRes.data.find(m => m._id === moduleId);
            setCourse(currentCourse);
            setModuleContent(currentModule);

            if (noteRes.data?.length > 0) {
                setNote(noteRes.data[0].content);
                setNoteId(noteRes.data[0]._id);
            }
            setFacultyNotes(facultyNotesRes.data || []);

            const p = progressRes.data || {};
            setProgress({
                videoCompleted:    !!p.videoCompleted,
                documentCompleted: !!p.documentCompleted,
                quizCompleted:     !!p.quizCompleted,
                isModuleCompleted: !!p.isModuleCompleted,
            });

            setLoading(false);
        } catch (error) {
            console.error('Error fetching module content', error);
            setLoading(false);
        }
    }, [courseId, moduleId]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'student') { navigate('/login'); return; }
        setUserInfo(user);
        fetchData();
    }, [navigate, fetchData]);

    // YouTube Player API integration
    useEffect(() => {
        if (!isYoutube || !moduleContent) return;
        
        let ytPlayer;

        const initPlayer = () => {
            if (!document.getElementById('yt-player')) return;
            try {
                ytPlayer = new window.YT.Player('yt-player', {
                    events: {
                        'onStateChange': (event) => {
                            if (event.data === 0) { // Ended
                                handleMarkVideoComplete();
                            }
                        }
                    }
                });
            } catch (err) {
                console.error("Error creating YouTube player", err);
            }
        };

        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = initPlayer;
        } else {
            const timer = setTimeout(initPlayer, 500);
            return () => clearTimeout(timer);
        }

        return () => {
            if (ytPlayer && typeof ytPlayer.destroy === 'function') {
                try {
                    ytPlayer.destroy();
                } catch (e) {}
            }
        };
    }, [isYoutube, moduleContent]);

    // ── Mark video complete ──
    const handleMarkVideoComplete = async () => {
        setMarkingVideo(true);
        try {
            await api.post('/progress/video-complete', { moduleId }, getConfig());
            setProgress(p => ({ ...p, videoCompleted: true }));
            showMsg('✅ Video marked as watched! Document step unlocked.');
        } catch (err) {
            showMsg(err.response?.data?.message || 'Failed to mark video.');
        } finally {
            setMarkingVideo(false);
        }
    };

    // ── Mark document complete ──
    const handleMarkDocumentComplete = async () => {
        if (progress.documentCompleted) return;
        setMarkingDoc(true);
        try {
            await api.post('/progress/document-complete', { moduleId }, getConfig());
            setProgress(p => ({ ...p, documentCompleted: true }));
            showMsg('✅ Document marked as read! Quiz step unlocked.');
        } catch (err) {
            console.error('Failed to mark document complete', err);
        } finally {
            setMarkingDoc(false);
        }
    };

    const showMsg = (msg) => {
        setActionMsg(msg);
        setTimeout(() => setActionMsg(''), 4000);
    };

    // ── Notes ──
    const handleSaveNote = async () => {
        setIsSaving(true); setNoteMessage('');
        try {
            const config = getConfig();
            if (noteId) {
                await api.put(`/notes/update/${noteId}`, { content: note }, config);
                setNoteMessage('Note updated successfully!');
            } else {
                const { data } = await api.post('/notes/create', { courseId, moduleId, content: note }, config);
                setNoteId(data._id);
                setNoteMessage('Note saved successfully!');
            }
        } catch { setNoteMessage('Failed to save note.'); }
        finally { setIsSaving(false); setTimeout(() => setNoteMessage(''), 3000); }
    };

    const handleDeleteNote = async () => {
        if (!noteId || !window.confirm('Delete this note?')) return;
        setIsSaving(true);
        try {
            await api.delete(`/notes/delete/${noteId}`, getConfig());
            setNote(''); setNoteId(null); setNoteMessage('Note deleted.');
        } catch { setNoteMessage('Failed to delete note.'); }
        finally { setIsSaving(false); setTimeout(() => setNoteMessage(''), 3000); }
    };

    const handleVideoTimeUpdate = () => {
        const v = videoRef.current;
        if (!v || !v.duration) return;
        const pct = (v.currentTime / v.duration) * 100;
        setVideoWatchPercent(Math.round(pct));
        if (pct >= 80 && !progress.videoCompleted) {
            handleMarkVideoComplete();
        }
    };

    const videoUnlocked    = true;
    const documentUnlocked = !hasVideo || progress.videoCompleted;
    const quizUnlocked     = (!hasVideo || progress.videoCompleted) &&
                              (!hasDocument || progress.documentCompleted);

    const steps = [
        ...(hasVideo    ? [{ id: 'video',    label: 'Video',    Icon: Video,    done: progress.videoCompleted,    active: videoUnlocked    && !progress.videoCompleted }]    : []),
        ...(hasDocument ? [{ id: 'document', label: 'Document', Icon: FileText, done: progress.documentCompleted, active: documentUnlocked && !progress.documentCompleted }] : []),
        { id: 'quiz', label: 'Quiz', Icon: Trophy, done: progress.quizCompleted, active: quizUnlocked && !progress.quizCompleted },
    ];

    // ── Guards ──
    if (!userInfo || loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center dark:bg-slate-900 gap-4">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-500 dark:text-gray-400">Loading Content...</p>
        </div>
    );

    if (!moduleContent || !course) return (
        <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Content Not Found</h2>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold" onClick={() => navigate(-1)}>Go Back</button>
        </div>
    );

    const embedUrl = getYouTubeEmbedUrl(moduleContent.videoUrl);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">

            {/* ──────── NAV ──────── */}
            <nav className="bg-blue-600 dark:bg-blue-900 text-white shadow-lg transition-colors duration-500 sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <BookOpen className="h-6 w-6 text-blue-100" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/student-dashboard')}>Learning Portal</span>
                            <span className="text-blue-300 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-blue-100 hidden sm:block cursor-pointer hover:text-white" onClick={() => navigate(`/student/courses/${courseId}`)}>{course.title}</span>
                            <span className="text-blue-300 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-white hidden md:block max-w-xs truncate">{moduleContent.title}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <ThemeToggle />
                            <button onClick={() => navigate(`/student/courses/${courseId}`)} className="text-sm font-bold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                                Back to Course
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

                {/* ──────── STEP TRACKER ──────── */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 mb-6">
                    <div className="flex flex-col items-center gap-4">
                        <div className="flex items-center gap-2 justify-between w-full flex-wrap">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-0.5">Learning Progress</p>
                                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{moduleContent.title}</h2>
                            </div>
                            {progress.isModuleCompleted && (
                                <span className="inline-flex items-center gap-1.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-full text-sm font-bold">
                                    <CheckCircle className="w-4 h-4" /> Module Completed!
                                </span>
                            )}
                        </div>
                        {steps.length > 0 && <StepTracker steps={steps} />}
                        {actionMsg && (
                            <div className="w-full text-center text-sm font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 py-2 px-4 rounded-xl">
                                {actionMsg}
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden mb-8">
                    {/* Header */}
                    <div className="p-8 md:p-12 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/30">
                        <div className="inline-flex items-center bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-bold mb-4">
                            Module {moduleContent.order || 1}
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">{moduleContent.title}</h1>
                        <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">{moduleContent.description}</p>
                    </div>

                    {/* ══ STEP 1: VIDEO ══ */}
                    <div className="p-4 sm:p-8 md:p-10 border-b border-gray-100 dark:border-slate-700">
                        <div className="flex items-center gap-3 mb-5">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${progress.videoCompleted ? 'bg-emerald-100 dark:bg-emerald-900/40' : 'bg-red-100 dark:bg-red-900/20'}`}>
                                {progress.videoCompleted
                                    ? <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                    : <Video className="w-5 h-5 text-red-500" />}
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 1 — Video Lecture</h3>
                            {progress.videoCompleted && <span className="text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">✅ Done</span>}
                        </div>

                        {!hasVideo ? (
                            <p className="text-gray-400 dark:text-slate-500 italic text-sm">No video provided for this module.</p>
                        ) : (
                            <div className="space-y-4">
                                {embedUrl ? (
                                    <>
                                        <div className="relative w-full overflow-hidden pt-[56.25%] rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 bg-black">
                                            <iframe
                                                id="yt-player"
                                                className="absolute top-0 left-0 w-full h-full"
                                                src={embedUrl}
                                                title={moduleContent.title}
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        </div>
                                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl">
                                            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                                <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                                                Watch the full video to unlock the next step.
                                            </p>
                                            <div className="flex gap-2">
                                                <a href={moduleContent.videoUrl} target="_blank" rel="noopener noreferrer"
                                                    className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors">
                                                    <Play className="w-3.5 h-3.5" /> YouTube
                                                </a>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-3">
                                        <video
                                            ref={videoRef}
                                            src={resolveAssetUrl(moduleContent.videoUrl)}
                                            controls
                                            className="w-full rounded-2xl border border-gray-200 dark:border-slate-700"
                                            onTimeUpdate={handleVideoTimeUpdate}
                                            onEnded={handleMarkVideoComplete}
                                        />
                                        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                                            <div className="flex items-center gap-2">
                                                <div className="w-32 h-2 bg-gray-200 dark:bg-slate-700 rounded-full">
                                                    <div className="h-2 bg-indigo-500 rounded-full transition-all" style={{ width: `${videoWatchPercent}%` }} />
                                                </div>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">{videoWatchPercent}% watched</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* ══ STEP 2: DOCUMENT ══ */}
                    <div className={`p-4 sm:p-8 md:p-10 border-b border-gray-100 dark:border-slate-700 transition-opacity ${documentUnlocked ? 'opacity-100' : 'opacity-60'}`}>
                        <div className="flex items-center gap-3 mb-5">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                progress.documentCompleted ? 'bg-emerald-100 dark:bg-emerald-900/40' :
                                documentUnlocked ? 'bg-blue-100 dark:bg-blue-900/20' : 'bg-gray-100 dark:bg-slate-700'
                            }`}>
                                {progress.documentCompleted
                                    ? <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                    : documentUnlocked
                                    ? <FileText className="w-5 h-5 text-blue-500" />
                                    : <Lock className="w-5 h-5 text-gray-400" />}
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Step 2 — Document / Reading</h3>
                            {progress.documentCompleted && <span className="text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">✅ Done</span>}
                        </div>

                        {!hasDocument ? (
                            <p className="text-gray-400 dark:text-slate-500 italic text-sm">No document provided for this module. This step is automatically completed.</p>
                        ) : !documentUnlocked ? (
                            <LockedCard message="Complete the video step to unlock document reading." />
                        ) : (
                            <div className="space-y-4">
                                <a
                                    href={resolveAssetUrl(moduleContent.documentUrl)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={handleMarkDocumentComplete}
                                    className="flex items-center justify-between p-5 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 rounded-2xl hover:shadow-md transition-all group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                                            <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">Open Reading Material</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm truncate mt-0.5">{moduleContent.documentUrl}</p>
                                        </div>
                                    </div>
                                    <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm font-bold hidden sm:flex">
                                        <ExternalLink className="w-4 h-4" /> Open
                                    </span>
                                </a>

                                {!progress.documentCompleted && (
                                    <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 rounded-xl">
                                        <p className="text-sm text-amber-700 dark:text-amber-400 font-medium flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                            Click the link above to open and read the document to unlock the quiz.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* ══ Textual Content (Reading material inside module) ══ */}
                    {moduleContent.content && (
                        <div className="p-8 md:p-12 border-b border-gray-100 dark:border-slate-700">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                                <BookOpen className="w-6 h-6 mr-3 text-indigo-500" /> Reading Material
                            </h3>
                            <div className="prose prose-blue dark:prose-invert max-w-none prose-lg">
                                {moduleContent.content.split('\n').map((paragraph, i) => (
                                    <p key={i} className="mb-4 text-gray-700 dark:text-gray-300">{paragraph}</p>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ══ Faculty Notes ══ */}
                    {facultyNotes.length > 0 && (
                        <div className="p-8 md:p-12 border-b border-gray-100 dark:border-slate-700 bg-indigo-50/30 dark:bg-indigo-900/10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                                    <BookMarked className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Faculty Notes</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Study material shared by your instructor for this module</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {facultyNotes.map(fn => (
                                    <div key={fn._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 shadow-sm p-5">
                                        <div className="flex justify-between items-start gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                                                    <h4 className="font-bold text-gray-900 dark:text-white text-base">{fn.title}</h4>
                                                </div>
                                                <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{fn.content}</p>
                                                <p className="text-xs text-gray-400 dark:text-slate-500 mt-3">
                                                    By {fn.createdBy?.name || 'Faculty'} · {new Date(fn.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const blob = new Blob([`${fn.title}\n\n${fn.content}`], { type: 'text/plain' });
                                                    const url  = URL.createObjectURL(blob);
                                                    const a    = document.createElement('a');
                                                    a.href = url; a.download = `${fn.title.replace(/[^a-z0-9]/gi, '_')}.txt`; a.click();
                                                    URL.revokeObjectURL(url);
                                                }}
                                                className="flex items-center gap-1.5 flex-shrink-0 px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-xs font-bold transition-colors"
                                            >
                                                <Download className="w-3.5 h-3.5" /> Download
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ══ Personal Notes ══ */}
                    <div className="p-8 md:p-12 border-t border-gray-100 dark:border-slate-700 bg-amber-50/30 dark:bg-amber-900/10">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                                <FileText className="w-6 h-6 mr-3 text-amber-500" /> My Personal Notes
                            </h3>
                            {noteMessage && <span className="text-sm font-medium text-amber-600 dark:text-amber-400">{noteMessage}</span>}
                        </div>
                        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                            <textarea
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="Write your highlights, takeaways, or questions here. These notes are private to you."
                                className="w-full min-h-[150px] p-4 bg-transparent text-gray-800 dark:text-gray-200 resize-y focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                            />
                            <div className="bg-gray-50 dark:bg-slate-900 px-4 py-3 flex justify-end space-x-3 border-t border-gray-100 dark:border-slate-700">
                                {noteId && (
                                    <button onClick={handleDeleteNote} disabled={isSaving}
                                        className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg text-sm font-bold transition-colors disabled:opacity-50">
                                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                                    </button>
                                )}
                                <button onClick={handleSaveNote} disabled={isSaving || !note.trim()}
                                    className="flex items-center px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-bold shadow-sm transition-colors disabled:opacity-50">
                                    <Save className="w-4 h-4 mr-2" />
                                    {isSaving ? 'Saving...' : (noteId ? 'Update Note' : 'Save Note')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ══ STEP 3: QUIZ CTA ══ */}
                <div className={`rounded-3xl p-8 sm:p-12 text-center shadow-xl relative overflow-hidden transition-all ${
                    quizUnlocked
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600'
                        : 'bg-gray-200 dark:bg-slate-800 border-2 border-dashed border-gray-300 dark:border-slate-700'
                }`}>
                    {quizUnlocked ? (
                        <>
                            <div className="absolute inset-0 bg-black/10" />
                            <div className="relative z-10 flex flex-col items-center">
                                {progress.quizCompleted
                                    ? <CheckCircle className="w-16 h-16 text-emerald-300 mb-6 drop-shadow-md" />
                                    : <Trophy className="w-16 h-16 text-yellow-300 mb-6 drop-shadow-md" />}
                                <h2 className="text-3xl font-black text-white mb-4">
                                    {progress.quizCompleted ? 'Quiz Completed! 🎉' : 'Ready for the Evaluation?'}
                                </h2>
                                <p className="text-blue-100 text-lg mb-8 max-w-2xl">
                                    {progress.quizCompleted
                                        ? `Great work on "${moduleContent.title}"! You have successfully completed this module.`
                                        : `Test your knowledge on "${moduleContent.title}". Scoring here will mark your module as complete.`}
                                </p>
                                <button
                                    onClick={() => navigate(`/student/modules/${moduleContent._id}/take-quiz`)}
                                    className="bg-white text-blue-700 hover:bg-blue-50 hover:scale-105 active:scale-95 px-10 py-4 rounded-2xl font-black text-lg shadow-xl transition-all flex items-center"
                                >
                                    <CheckCircle className="w-6 h-6 mr-3" />
                                    {progress.quizCompleted ? 'Retake Quiz' : 'Take Quiz Now'}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-16 h-16 bg-gray-300 dark:bg-slate-700 rounded-full flex items-center justify-center">
                                <Lock className="w-8 h-8 text-gray-500 dark:text-slate-400" />
                            </div>
                            <h2 className="text-2xl font-black text-gray-500 dark:text-slate-400">Quiz Locked</h2>
                            <p className="text-gray-400 dark:text-slate-500 text-base max-w-md">
                                {!progress.videoCompleted && hasVideo
                                    ? '🎬 Complete the video step to unlock the quiz.'
                                    : !progress.documentCompleted && hasDocument
                                    ? '📄 Complete the document reading step to unlock the quiz.'
                                    : 'Complete all previous steps to unlock the quiz.'}
                            </p>
                        </div>
                    )}
                </div>

                <div className="h-10" />
            </main>
        </div>
    );
};

export default StudentModuleContentView;
