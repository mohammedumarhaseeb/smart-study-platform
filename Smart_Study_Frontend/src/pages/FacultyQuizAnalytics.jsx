import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BarChart2, Download, Users, CheckCircle, XCircle, LayoutList } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const FacultyQuizAnalytics = () => {
    const { moduleId } = useParams();
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || (user.role !== 'faculty' && user.role !== 'admin')) {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchAnalytics();
        }
    }, [navigate, moduleId]);

    const fetchAnalytics = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get(`/quizzes/results/module/${moduleId}`, config);
            setResults(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            setLoading(false);
        }
    };

    const handleExportRoster = () => {
        const element = document.getElementById('roster-export-container');
        element.style.display = 'block';

        const opt = {
            margin: 0.5,
            filename: `Module_${moduleId}_Performance_Roster.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            element.style.display = 'none';
        });
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white">Loading Analytics...</div>;

    // Derived stats
    const totalStudents = results.length;
    const passedStudents = results.filter(r => r.passed).length;
    const averageScore = totalStudents > 0
        ? results.reduce((acc, curr) => acc + curr.percentage, 0) / totalStudents
        : 0;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <BarChart2 className="h-6 w-6 text-emerald-400" />
                            <span className="font-bold text-xl tracking-tight hidden sm:block">Module Analytics Engine</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <ThemeToggle />
                            <button onClick={() => navigate(-1)} className="text-sm font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors flex items-center">
                                <LayoutList className="w-4 h-4 mr-1" /> Back to Modules
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Performance Overview</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Review how your students performed on this module's evaluation.</p>
                    </div>
                    {results.length > 0 && (
                        <button
                            onClick={handleExportRoster}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold transition-transform hover:-translate-y-0.5 shadow-md flex items-center justify-center"
                        >
                            <Download className="w-5 h-5 mr-2" />
                            Export Roster
                        </button>
                    )}
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 flex items-center">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl mr-4">
                            <Users className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase">Submissions</p>
                            <p className="text-2xl font-black text-gray-900 dark:text-white">{totalStudents}</p>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 flex items-center">
                        <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl mr-4">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase">Passing Rate</p>
                            <p className="text-2xl font-black text-gray-900 dark:text-white">
                                {totalStudents > 0 ? ((passedStudents / totalStudents) * 100).toFixed(0) : 0}%
                            </p>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 flex items-center">
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl mr-4">
                            <BarChart2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase">Avg Class Score</p>
                            <p className="text-2xl font-black text-gray-900 dark:text-white">
                                {averageScore.toFixed(1)}%
                            </p>
                        </div>
                    </div>
                </div>

                {/* Data Table */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Student Name</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Score</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 right">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                {results.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-gray-500 dark:text-slate-400 font-medium">
                                            No evaluation results found for this module yet.
                                        </td>
                                    </tr>
                                ) : (
                                    results.map((r) => (
                                        <tr key={r._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                                                {r.studentId?.name || 'Unknown'}
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                                {r.studentId?.email || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                                                {r.percentage.toFixed(0)}% <span className="text-xs text-gray-500 font-normal ml-1">({r.marksObtained}/{r.totalMarks})</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${r.passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                                                    {r.passed ? 'PASSED' : 'FAILED'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                                                {new Date(r.createdAt).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* HIDDEN TEMPLATE FOR PDF EXPORT */}
                <div id="roster-export-container" style={{ display: 'none' }} className="w-[850px] bg-white p-10 font-sans text-black">
                    <div className="border-b-4 border-slate-900 pb-6 mb-8 flex justify-between items-end">
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 uppercase">Smart.Study Report</h1>
                            <p className="text-xl font-bold text-slate-600 mt-2">Class Performance Roster</p>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-slate-500">Generated By: {userInfo?.name}</p>
                            <p className="text-slate-500">{new Date().toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="flex gap-4 mb-8">
                        <div className="bg-slate-100 p-4 rounded-xl flex-1 border border-slate-200">
                            <p className="uppercase text-xs font-bold text-slate-500 mb-1">Total Submissions</p>
                            <p className="text-2xl font-black text-slate-900">{totalStudents}</p>
                        </div>
                        <div className="bg-slate-100 p-4 rounded-xl flex-1 border border-slate-200">
                            <p className="uppercase text-xs font-bold text-slate-500 mb-1">Passing Rate</p>
                            <p className="text-2xl font-black text-slate-900">{totalStudents > 0 ? ((passedStudents / totalStudents) * 100).toFixed(0) : 0}%</p>
                        </div>
                        <div className="bg-slate-100 p-4 rounded-xl flex-1 border border-slate-200">
                            <p className="uppercase text-xs font-bold text-slate-500 mb-1">Average Score</p>
                            <p className="text-2xl font-black text-slate-900">{averageScore.toFixed(1)}%</p>
                        </div>
                    </div>

                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-900 text-white text-xs font-bold uppercase">
                            <tr>
                                <th className="px-4 py-3 border-b-2 border-slate-900">Student Name</th>
                                <th className="px-4 py-3 border-b-2 border-slate-900">Score</th>
                                <th className="px-4 py-3 border-b-2 border-slate-900">Points</th>
                                <th className="px-4 py-3 border-b-2 border-slate-900">Status</th>
                                <th className="px-4 py-3 border-b-2 border-slate-900 text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {results.map((r, i) => (
                                <tr key={r._id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                                    <td className="px-4 py-3 font-bold text-slate-900">{r.studentId?.name || 'Unknown'}</td>
                                    <td className="px-4 py-3 font-bold text-slate-900">{r.percentage.toFixed(0)}%</td>
                                    <td className="px-4 py-3 text-slate-600">{r.marksObtained}/{r.totalMarks}</td>
                                    <td className={`px-4 py-3 font-black ${r.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                                        {r.passed ? 'PASSED' : 'FAILED'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-500 text-sm text-right">{new Date(r.createdAt).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="mt-12 text-center text-sm font-bold text-slate-400">
                        <p>End of Report generated securely by Smart.Study Analytics Engine.</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FacultyQuizAnalytics;
