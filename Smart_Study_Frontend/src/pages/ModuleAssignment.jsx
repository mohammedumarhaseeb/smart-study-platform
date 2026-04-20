import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, CheckCircle, Filter } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const ModuleAssignment = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [courses, setCourses] = useState([]);
    const [modules, setModules] = useState([]);
    
    // Form state
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedModule, setSelectedModule] = useState('');
    
    // Filter state
    const [department, setDepartment] = useState('');
    const [year, setYear] = useState('');
    const [section, setSection] = useState('');
    
    // Students state
    const [students, setStudents] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchingStudents, setFetchingStudents] = useState(false);
    const [assigning, setAssigning] = useState(false);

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

    const fetchModulesForCourse = async (courseId) => {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            // Depending on API, could be /courses/ID or /modules directly. 
            // Often GET /courses/:id populates modules, or we can use modules API.
            // Let's assume hitting /courses/:id returns populated modules, or we hit /modules?courseId=...
            const { data } = await api.get(`/courses/${courseId}`, config);
            setModules(data.modules || []);
        } catch (error) {
            console.error('Error fetching modules', error);
        }
    };

    const handleCourseChange = (e) => {
        const courseId = e.target.value;
        setSelectedCourse(courseId);
        setSelectedModule('');
        setModules([]);
        if (courseId) {
            fetchModulesForCourse(courseId);
        }
    };

    const handleFilterStudents = async () => {
        setFetchingStudents(true);
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const queryParams = new URLSearchParams();
            if (department) queryParams.append('department', department);
            if (year) queryParams.append('year', year);
            if (section) queryParams.append('section', section);

            const { data } = await api.get(`/management/students/filter?${queryParams.toString()}`, config);
            setStudents(data);
            setSelectedStudents([]); // Reset selection on new fetch
        } catch (error) {
            console.error('Error fetching filtered students', error);
        } finally {
            setFetchingStudents(false);
        }
    };

    const toggleStudent = (studentId) => {
        if (selectedStudents.includes(studentId)) {
            setSelectedStudents(selectedStudents.filter(id => id !== studentId));
        } else {
            setSelectedStudents([...selectedStudents, studentId]);
        }
    };

    const handleSelectAll = () => {
        if (selectedStudents.length === students.length) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(students.map(s => s._id));
        }
    };

    const handleAssign = async () => {
        if (!selectedCourse || !selectedModule) {
            alert('Please select a course and a module.');
            return;
        }
        if (selectedStudents.length === 0) {
            alert('Please select at least one student.');
            return;
        }

        setAssigning(true);
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await api.post('/assignments/create', {
                courseId: selectedCourse,
                moduleId: selectedModule,
                studentIds: selectedStudents
            }, config);
            
            alert('Module assigned to students successfully!');
            setSelectedStudents([]);
        } catch (error) {
            console.error('Error assigning module', error);
            alert(error.response?.data?.message || 'Failed to assign module.');
        } finally {
            setAssigning(false);
        }
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-gray-900 dark:text-white">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <UserPlus className="h-6 w-6 text-emerald-400" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/faculty-dashboard')}>Faculty Portal</span>
                            <span className="text-slate-500 font-bold hidden sm:block">/</span>
                            <span className="font-medium text-white hidden sm:block">Assign Module</span>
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

            <main className="flex-grow max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Assign Module</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Filter students by academic data and assign them specific modules.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Filter and Selection Section */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                                <Search className="w-5 h-5 mr-2 text-indigo-500" />
                                Course & Module Selection
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Select Course</label>
                                    <select value={selectedCourse} onChange={handleCourseChange} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                                        <option value="">-- Choose Course --</option>
                                        {courses.map(course => (
                                            <option key={course._id} value={course._id}>{course.title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Select Module</label>
                                    <select value={selectedModule} onChange={(e) => setSelectedModule(e.target.value)} disabled={!selectedCourse} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed">
                                        <option value="">-- Choose Module --</option>
                                        {modules.map((mod) => (
                                            <option key={mod._id} value={mod._id}>{mod.title}</option>
                                        ))}
                                    </select>
                                    {selectedCourse && modules.length === 0 && <p className="text-xs text-red-500 mt-1">No modules found for this course.</p>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                                <Filter className="w-5 h-5 mr-2 text-emerald-500" />
                                Student Filters
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Department</label>
                                    <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
                                        <option value="">Any Department</option>
                                        <option value="CSE">CSE</option>
                                        <option value="ECE">ECE</option>
                                        <option value="EEE">EEE</option>
                                        <option value="MECH">MECH</option>
                                        <option value="CIVIL">CIVIL</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Year</label>
                                    <select value={year} onChange={(e) => setYear(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
                                        <option value="">Any Year</option>
                                        <option value="1">1st Year</option>
                                        <option value="2">2nd Year</option>
                                        <option value="3">3rd Year</option>
                                        <option value="4">4th Year</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Section</label>
                                    <select value={section} onChange={(e) => setSection(e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
                                        <option value="">Any Section</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                    </select>
                                </div>
                                <button
                                    onClick={handleFilterStudents}
                                    disabled={fetchingStudents}
                                    className="w-full mt-2 bg-slate-800 hover:bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold transition-colors flex justify-center items-center"
                                >
                                    {fetchingStudents ? 'Fetching...' : 'Fetch Students'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Students Table */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col h-full">
                            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 flex justify-between items-center flex-wrap gap-4">
                                <h3 className="font-bold text-gray-900 dark:text-white">
                                    Target Students ({students.length})
                                </h3>
                                <div className="flex items-center gap-4">
                                    {students.length > 0 && (
                                        <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors">
                                            <input 
                                                type="checkbox" 
                                                checked={students.length > 0 && selectedStudents.length === students.length}
                                                onChange={handleSelectAll}
                                                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                                            />
                                            <span className="font-bold">Select All</span>
                                        </label>
                                    )}
                                    <button
                                        onClick={handleAssign}
                                        disabled={assigning || selectedStudents.length === 0 || !selectedModule}
                                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white px-5 py-2 rounded-xl font-bold transition-colors shadow-sm flex items-center"
                                    >
                                        {assigning ? (
                                            <span className="flex items-center">
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Assigning...
                                            </span>
                                        ) : (
                                            <>
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                Assign ({selectedStudents.length})
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-x-auto flex-grow max-h-[600px] overflow-y-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider sticky top-0 z-10 backdrop-blur-sm">
                                        <tr>
                                            <th className="px-6 py-4 w-12">Select</th>
                                            <th className="px-6 py-4">Student</th>
                                            <th className="px-6 py-4">Roll No</th>
                                            <th className="px-6 py-4">Dept</th>
                                            <th className="px-6 py-4">Year</th>
                                            <th className="px-6 py-4">Sec</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                        {students.map((student) => (
                                            <tr 
                                                key={student._id} 
                                                className={`cursor-pointer transition-colors ${selectedStudents.includes(student._id) ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : 'hover:bg-gray-50/80 dark:hover:bg-slate-700/30'}`}
                                                onClick={() => toggleStudent(student._id)}
                                            >
                                                <td className="px-6 py-4">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedStudents.includes(student._id)}
                                                        onChange={() => toggleStudent(student._id)}
                                                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="font-bold text-gray-900 dark:text-white">{student.name}</div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">{student.email}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{student.rollNo || '-'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{student.department || '-'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{student.year || '-'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">{student.section || '-'}</td>
                                            </tr>
                                        ))}
                                        {students.length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-12 text-center text-gray-500 dark:text-slate-400">
                                                    No students fetched yet. Use the filters on the left to find students.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ModuleAssignment;
