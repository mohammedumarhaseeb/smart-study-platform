import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Users, Clock, Edit2, Trash2 } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const CourseCreation = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [deadline, setDeadline] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [currentCourseId, setCurrentCourseId] = useState(null);
    const [courseToDelete, setCourseToDelete] = useState(null);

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
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get('/courses', config);
            setCourses(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching courses', error);
            setLoading(false);
        }
    };

    const handleSubmitCourse = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            if (isEditing) {
                const { data } = await api.put(`/courses/${currentCourseId}`, { title, description, deadline }, config);
                setCourses(courses.map(c => c._id === currentCourseId ? data : c));
            } else {
                const { data } = await api.post('/courses', { title, description, deadline }, config);
                setCourses([...courses, data]);
            }
            closeModal();
        } catch (error) {
            console.error('Error saving course', error);
        }
    };

    const handleDeleteCourse = async () => {
        if (!courseToDelete) return;
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await api.delete(`/courses/${courseToDelete}`, config);
            setCourses(courses.filter(c => c._id !== courseToDelete));
            setCourseToDelete(null);
        } catch (error) {
            console.error('Error deleting course', error);
            alert('Failed to delete course. ' + (error.response?.data?.message || ''));
            setCourseToDelete(null);
        }
    };

    const openEditModal = (course) => {
        setIsEditing(true);
        setCurrentCourseId(course._id);
        setTitle(course.title);
        setDescription(course.description);
        setDeadline(course.deadline ? course.deadline.split('T')[0] : '');
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setIsEditing(false);
        setCurrentCourseId(null);
        setTitle('');
        setDescription('');
        setDeadline('');
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 dark:text-white">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <BookOpen className="h-6 w-6 text-emerald-400" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/faculty-dashboard')}>Faculty Portal</span>
                            <span className="text-slate-500 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-white hidden sm:block">Course Management</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <ThemeToggle />
                            <button onClick={() => navigate('/faculty-dashboard')} className="text-sm font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors">
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Course Management</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Create subjects, modules, and assign students.</p>
                    </div>
                    <button
                        onClick={() => { closeModal(); setShowModal(true); }}
                        className="flex items-center bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-colors shadow-sm"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        New Course
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map(course => (
                        <div key={course._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-md transition-shadow">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{course.title}</h3>
                                    <div className="flex items-center space-x-2">
                                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${course.approvalStatus === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' :
                                            course.approvalStatus === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' :
                                                'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                                            }`}>
                                            {course.approvalStatus}
                                        </span>
                                        <button onClick={() => openEditModal(course)} className="text-gray-400 hover:text-emerald-500 transition-colors" title="Edit Course">
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => setCourseToDelete(course._id)} className="text-gray-400 hover:text-red-500 transition-colors" title="Delete Course">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 line-clamp-2">{course.description}</p>

                                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                                    <Users className="h-4 w-4 mr-2" />
                                    {course.assignedStudents?.length || 0} Students Assigned
                                </div>
                                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-6">
                                    <Clock className="h-4 w-4 mr-2" />
                                    {course.deadline ? new Date(course.deadline).toLocaleDateString() : 'No deadline'}
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => navigate(`/faculty/courses/${course._id}/modules`)}
                                        className="flex-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold py-2 rounded-lg transition-colors border border-indigo-100 dark:border-indigo-800/30"
                                    >
                                        Modules
                                    </button>
                                    <button
                                        onClick={() => navigate(`/faculty/courses/${course._id}/assign`)}
                                        disabled={course.approvalStatus !== 'Approved'}
                                        className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 outline-none text-slate-700 dark:text-slate-300 font-bold py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 dark:border-slate-600"
                                    >
                                        Assign
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {/* Create Course Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/50">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{isEditing ? 'Edit Course' : 'Create New Course'}</h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSubmitCourse} className="p-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                        placeholder="e.g., Advanced Java Concepts"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                                    <textarea
                                        required
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        rows="3"
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                        placeholder="Course overview..."
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Deadline</label>
                                    <input
                                        type="date"
                                        value={deadline}
                                        onChange={(e) => setDeadline(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                    />
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end gap-3">
                                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-5 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm">
                                    {isEditing ? 'Update Course' : 'Publish Course'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {courseToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 text-center">
                            <Trash2 className="mx-auto mb-4 text-red-500 w-12 h-12" />
                            <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
                                Are you sure you want to delete this course?
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                                This action is permanent and will delete all associated modules, quizzes, and student progress.
                            </p>
                            <div className="flex justify-center gap-4">
                                <button
                                    onClick={() => setCourseToDelete(null)}
                                    className="px-5 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                                >
                                    No, cancel
                                </button>
                                <button
                                    onClick={handleDeleteCourse}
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

export default CourseCreation;
