import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Plus, LayoutList, CheckCircle, BarChart2, Edit2, Trash2 } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const ModuleCreation = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [course, setCourse] = useState(null);
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [content, setContent] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [documentUrl, setDocumentUrl] = useState('');
    const [order, setOrder] = useState(1);
    const [isEditing, setIsEditing] = useState(false);
    const [currentModuleId, setCurrentModuleId] = useState(null);
    const [moduleToDelete, setModuleToDelete] = useState(null);

    const [videoSourceType, setVideoSourceType] = useState('url'); // 'url' | 'file'
    const [docSourceType, setDocSourceType] = useState('url'); // 'url' | 'file'
    const [uploadingVideo, setUploadingVideo] = useState(false);
    const [uploadingDoc, setUploadingDoc] = useState(false);

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        if (type === 'video') {
            setUploadingVideo(true);
        } else {
            setUploadingDoc(true);
        }

        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}`,
                }
            };
            const { data } = await api.post('/upload', formData, config);
            if (type === 'video') {
                setVideoUrl(data.url);
            } else {
                setDocumentUrl(data.url);
            }
        } catch (error) {
            console.error('File upload failed', error);
            alert('File upload failed. ' + (error.response?.data?.message || 'Please try again.'));
        } finally {
            if (type === 'video') {
                setUploadingVideo(false);
            } else {
                setUploadingDoc(false);
            }
        }
    };

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'faculty') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchData();
        }
    }, [navigate, courseId]);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            // In a real app we would have a specific get course by id endpoint too, fallback to filtering all
            const courseRes = await api.get('/courses', config);
            const currentCourse = courseRes.data.find(c => c._id === courseId);
            setCourse(currentCourse);

            if (currentCourse) {
                const modulesRes = await api.get(`/modules/${courseId}/modules`, config);
                setModules(modulesRes.data);
                setOrder(modulesRes.data.length + 1);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data', error);
            setLoading(false);
        }
    };

    const handleSubmitModule = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            
            if (isEditing) {
                const { data } = await api.put(`/modules/${courseId}/modules/${currentModuleId}`, {
                    title, description, content, videoUrl, documentUrl, order
                }, config);
                setModules(modules.map(m => m._id === currentModuleId ? data : m).sort((a, b) => a.order - b.order));
            } else {
                const { data } = await api.post(`/modules/${courseId}/modules`, {
                    title, description, content, videoUrl, documentUrl, order
                }, config);
                setModules([...modules, data].sort((a, b) => a.order - b.order));
            }
            
            closeModal();
        } catch (error) {
            console.error('Error saving module', error);
        }
    };

    const handleDeleteModule = async () => {
        if (!moduleToDelete) return;
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await api.delete(`/modules/${courseId}/modules/${moduleToDelete}`, config);
            setModules(modules.filter(m => m._id !== moduleToDelete));
            setModuleToDelete(null);
        } catch (error) {
            console.error('Error deleting module', error);
            alert('Failed to delete module. ' + (error.response?.data?.message || ''));
            setModuleToDelete(null);
        }
    };

    const openEditModal = (mod) => {
        setIsEditing(true);
        setCurrentModuleId(mod._id);
        setTitle(mod.title);
        setDescription(mod.description || '');
        setContent(mod.content || '');
        setVideoUrl(mod.videoUrl || '');
        setDocumentUrl(mod.documentUrl || '');
        setOrder(mod.order);
        setVideoSourceType(mod.videoUrl && mod.videoUrl.startsWith('/uploads/') ? 'file' : 'url');
        setDocSourceType(mod.documentUrl && mod.documentUrl.startsWith('/uploads/') ? 'file' : 'url');
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setIsEditing(false);
        setCurrentModuleId(null);
        setTitle('');
        setDescription('');
        setContent('');
        setVideoUrl('');
        setDocumentUrl('');
        setOrder(modules.length + 1);
        setVideoSourceType('url');
        setDocSourceType('url');
        setUploadingVideo(false);
        setUploadingDoc(false);
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 dark:text-white">Loading...</div>;

    if (!course) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 dark:text-white">Course not found or unauthorized</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <LayoutList className="h-6 w-6 text-emerald-400" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/faculty-dashboard')}>Faculty Portal</span>
                            <span className="text-slate-500 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-slate-300 hidden sm:block cursor-pointer" onClick={() => navigate('/faculty/courses')}>Courses</span>
                            <span className="text-slate-500 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-white hidden sm:block">Modules</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <ThemeToggle />
                            <button onClick={() => navigate('/faculty/courses')} className="text-sm font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors">
                                Back to Courses
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Modules: {course.title}</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage subtopics and curriculum structure.</p>
                    </div>
                    {course.approvalStatus === 'Approved' ? (
                        <button
                            onClick={() => { closeModal(); setShowModal(true); }}
                            className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-colors shadow-sm"
                        >
                            <Plus className="h-5 w-5 mr-2" />
                            Add Module
                        </button>
                    ) : (
                        <span className="text-sm bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 px-4 py-2 rounded-lg font-bold border border-amber-200 dark:border-amber-800/50">
                            Course must be Approved to add modules
                        </span>
                    )}
                </div>

                <div className="space-y-4">
                    {modules.map((mod, index) => (
                        <div key={mod._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow">
                            <div className="flex items-start">
                                <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 w-10 h-10 rounded-full flex items-center justify-center font-bold mr-4 shrink-0">
                                    {mod.order || index + 1}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                                        {mod.title}
                                        <div className="flex items-center space-x-2">
                                            <button onClick={() => openEditModal(mod)} className="text-gray-400 hover:text-indigo-500 transition-colors" title="Edit Module">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => setModuleToDelete(mod._id)} className="text-gray-400 hover:text-red-500 transition-colors" title="Delete Module">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 max-w-2xl">{mod.description || 'No description provided.'}</p>
                                    {mod.videoUrl && (
                                        <div className="mt-2 flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-50 dark:bg-indigo-900/30 w-max px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-800/50">
                                            <span>▶</span>
                                            <a href={mod.videoUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">Video Attached</a>
                                        </div>
                                    )}
                                    {mod.documentUrl && (
                                        <div className="mt-1 flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-900/30 w-max px-3 py-1 rounded-full border border-blue-100 dark:border-blue-800/50">
                                            <span>📄</span>
                                            <a href={mod.documentUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">Document Attached</a>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                                <button
                                    onClick={() => navigate(`/faculty/modules/${mod._id}/analytics`)}
                                    className="flex-1 sm:flex-none border border-indigo-200 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-400 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 px-4 py-2 rounded-lg font-bold transition-colors flex items-center justify-center"
                                >
                                    <BarChart2 className="w-4 h-4 mr-2" />
                                    Analytics
                                </button>
                                <button
                                    onClick={() => navigate(`/faculty/modules/${mod._id}/quiz`)}
                                    className="flex-1 sm:flex-none border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 px-4 py-2 rounded-lg font-bold transition-colors flex items-center justify-center"
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Manage Quiz
                                </button>
                            </div>
                        </div>
                    ))}

                    {modules.length === 0 && (
                        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 border-dashed">
                            <BookOpen className="h-12 w-12 text-gray-300 dark:text-slate-600 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Modules Yet</h3>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">Start building your curriculum by adding the first module.</p>
                        </div>
                    )}
                </div>
            </main>

            {/* Create Module Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/50">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{isEditing ? 'Edit Module' : 'Add New Module'}</h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSubmitModule} className="p-6 max-h-[80vh] overflow-y-auto">
                            <div className="space-y-4">
                                <div className="grid grid-cols-4 gap-4">
                                    <div className="col-span-1">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Order Index</label>
                                        <input
                                            type="number" min="1"
                                            value={order} onChange={(e) => setOrder(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                    <div className="col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Module Title *</label>
                                        <input
                                            type="text" required
                                            value={title} onChange={(e) => setTitle(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Short Description</label>
                                    <input
                                        type="text"
                                        value={description} onChange={(e) => setDescription(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content (Markdown/Text)</label>
                                    <textarea
                                        value={content} onChange={(e) => setContent(e.target.value)}
                                        rows="4"
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white font-mono text-sm"
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Video Lecture</label>
                                    <div className="flex gap-2 mb-2">
                                        <button
                                            type="button"
                                            onClick={() => { setVideoSourceType('url'); setVideoUrl(''); }}
                                            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                                                videoSourceType === 'url'
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                    : 'bg-gray-50 text-gray-600 dark:bg-slate-700 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            YouTube / Link
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setVideoSourceType('file'); setVideoUrl(''); }}
                                            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                                                videoSourceType === 'file'
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                    : 'bg-gray-50 text-gray-600 dark:bg-slate-700 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            Upload File
                                        </button>
                                    </div>
                                    
                                    {videoSourceType === 'url' ? (
                                        <input
                                            type="url"
                                            value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                            placeholder="https://youtube.com/... or external video URL"
                                        />
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            <input
                                                type="file"
                                                accept="video/*"
                                                onChange={(e) => handleFileUpload(e, 'video')}
                                                className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950/40 dark:file:text-indigo-400 hover:file:bg-indigo-100 border border-gray-200 dark:border-slate-600 rounded-xl p-1 bg-white dark:bg-slate-700"
                                            />
                                            {uploadingVideo && (
                                                <p className="text-xs text-indigo-600 dark:text-indigo-400 animate-pulse font-medium">Uploading video to server, please wait...</p>
                                            )}
                                            {videoUrl && !uploadingVideo && (
                                                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">✓ Uploaded: {videoUrl.split('/').pop()}</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Document / PDF Reading</label>
                                    <div className="flex gap-2 mb-2">
                                        <button
                                            type="button"
                                            onClick={() => { setDocSourceType('url'); setDocumentUrl(''); }}
                                            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                                                docSourceType === 'url'
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                    : 'bg-gray-50 text-gray-600 dark:bg-slate-700 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            External Link
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setDocSourceType('file'); setDocumentUrl(''); }}
                                            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                                                docSourceType === 'file'
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                    : 'bg-gray-50 text-gray-600 dark:bg-slate-700 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            Upload File
                                        </button>
                                    </div>

                                    {docSourceType === 'url' ? (
                                        <input
                                            type="url"
                                            value={documentUrl} onChange={(e) => setDocumentUrl(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                            placeholder="https://drive.google.com/... or any PDF link"
                                        />
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            <input
                                                type="file"
                                                accept=".pdf,.doc,.docx,.txt"
                                                onChange={(e) => handleFileUpload(e, 'document')}
                                                className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950/40 dark:file:text-indigo-400 hover:file:bg-indigo-100 border border-gray-200 dark:border-slate-600 rounded-xl p-1 bg-white dark:bg-slate-700"
                                            />
                                            {uploadingDoc && (
                                                <p className="text-xs text-indigo-600 dark:text-indigo-400 animate-pulse font-medium">Uploading document to server, please wait...</p>
                                            )}
                                            {documentUrl && !uploadingDoc && (
                                                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">✓ Uploaded: {documentUrl.split('/').pop()}</p>
                                            )}
                                        </div>
                                    )}
                                    <p className="text-xs text-gray-400 mt-1">Students must read this before taking the quiz.</p>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-700">
                                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm">
                                    {isEditing ? 'Save Changes' : 'Save Module'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {moduleToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 text-center">
                            <Trash2 className="mx-auto mb-4 text-red-500 w-12 h-12" />
                            <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
                                Are you sure you want to delete this module?
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                                This action is permanent. Any attached quizzes and materials will also be deleted.
                            </p>
                            <div className="flex justify-center gap-4">
                                <button
                                    onClick={() => setModuleToDelete(null)}
                                    className="px-5 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                                >
                                    No, cancel
                                </button>
                                <button
                                    onClick={handleDeleteModule}
                                    className="px-5 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-sm"
                                >
                                    Yes, delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ModuleCreation;
