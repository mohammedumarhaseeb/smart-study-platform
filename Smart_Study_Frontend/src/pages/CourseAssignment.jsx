import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { UserPlus, Search, CheckCircle } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const CourseAssignment = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [course, setCourse] = useState(null);
    const [students, setStudents] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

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

            const [courseRes, usersRes] = await Promise.all([
                api.get('/courses', config),
                // In real app, this should be an endpoint that fetches only students
                api.get('/management/users', config).catch(() => ({ data: [] }))
            ]);

            const currentCourse = courseRes.data.find(c => c._id === courseId);
            setCourse(currentCourse);

            if (currentCourse) {
                // If the user fetching endpoint fails (needs admin role), simulate with mock or empty
                const allStudents = usersRes.data.filter(u => u.role === 'student');
                setStudents(allStudents);

                // Pre-select already assigned students
                const assignedIds = currentCourse.assignedStudents?.map(s => s._id || s) || [];
                setSelectedStudents(assignedIds);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data', error);
            setLoading(false);
        }
    };

    const toggleStudent = (studentId) => {
        if (selectedStudents.includes(studentId)) {
            setSelectedStudents(selectedStudents.filter(id => id !== studentId));
        } else {
            setSelectedStudents([...selectedStudents, studentId]);
        }
    };

    const handleAssign = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await api.put(`/courses/${courseId}/assign`, { studentIds: selectedStudents }, config);
            alert('Students assigned successfully!');
            navigate('/faculty/courses');
        } catch (error) {
            console.error('Error assigning students', error);
            alert('Failed to assign students.');
        }
    };

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white">Loading...</div>;

    if (!course) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white">Course not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <UserPlus className="h-6 w-6 text-emerald-400" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/faculty-dashboard')}>Faculty Portal</span>
                            <span className="text-slate-500 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-slate-300 hidden sm:block cursor-pointer" onClick={() => navigate('/faculty/courses')}>Courses</span>
                            <span className="text-slate-500 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-white hidden sm:block">Assign Students</span>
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

            <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Assign to: {course.title}</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Select students to enroll them in this subject.</p>
                    </div>
                    <button
                        onClick={handleAssign}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold transition-colors shadow-sm flex items-center"
                    >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Assign
                    </button>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                        <div className="relative w-full max-w-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                            />
                        </div>
                        <span className="text-sm font-bold text-gray-500 dark:text-gray-400 ml-4">
                            Selected: {selectedStudents.length}
                        </span>
                    </div>

                    <div className="max-h-[60vh] overflow-y-auto w-full">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider sticky top-0 z-10 backdrop-blur-sm">
                                <tr>
                                    <th className="px-6 py-4 w-12">Select</th>
                                    <th className="px-6 py-4">Student Name</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Joined Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                {filteredStudents.map((student) => (
                                    <tr
                                        key={student._id}
                                        className={`cursor-pointer transition-colors ${selectedStudents.includes(student._id) ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : 'hover:bg-gray-50/80 dark:hover:bg-slate-700/30'}`}
                                        onClick={() => toggleStudent(student._id)}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedStudents.includes(student._id)}
                                                    onChange={() => toggleStudent(student._id)}
                                                    className="w-5 h-5 text-emerald-600 border-gray-300 dark:border-slate-600 rounded focus:ring-emerald-500 focus:ring-2 dark:bg-slate-700"
                                                />
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900 dark:text-white">
                                            {student.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                                            {student.email}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-slate-400 font-medium">
                                            {new Date(student.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                                {filteredStudents.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center text-gray-500 dark:text-slate-400">
                                            {students.length === 0 ? 'No students found in the system. Check API availability.' : 'No students match your search.'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CourseAssignment;
