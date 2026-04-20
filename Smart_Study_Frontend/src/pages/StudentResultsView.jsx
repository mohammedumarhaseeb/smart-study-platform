import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Award, CheckCircle, XCircle, ChevronLeft } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const StudentResultsView = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const reportRef = useRef();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'student') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchResults();
        }
    }, [navigate]);

    const fetchResults = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get('/quizzes/results/student', config);
            setResults(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching results:', error);
            setLoading(false);
        }
    };

    const handleDownload = (result) => {
        const element = document.getElementById(`certificate-${result._id}`);
        // Temporarily unhide for the PDF generation
        element.style.display = 'block';

        const opt = {
            margin: 0.5,
            filename: `${result.courseId.title}_Certificate_${userInfo.name}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            // Hide it again
            element.style.display = 'none';
        });
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white">Loading Results...</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-indigo-600 dark:bg-indigo-900 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <Award className="h-6 w-6 text-indigo-100" />
                            <span className="font-bold text-xl tracking-tight hidden sm:block">My Quiz Portfolio</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <ThemeToggle />
                            <button onClick={() => navigate('/student-dashboard')} className="text-sm font-bold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors flex items-center">
                                <ChevronLeft className="w-4 h-4 mr-1" /> Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Performance Analytics</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Review your past evaluations and download your completion certificates.</p>
                </div>

                {results.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-12 text-center border border-gray-100 dark:border-slate-700">
                        <Award className="w-16 h-16 text-gray-300 dark:text-slate-600 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Evaluations Found</h3>
                        <p className="text-gray-500 dark:text-gray-400">You haven't completed any quizzes yet. Check your course modules!</p>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {results.map((result) => (
                            <div key={result._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col transition-all hover:shadow-md">
                                <div className={`px-6 py-4 flex justify-between items-center ${result.passed ? 'bg-emerald-50 dark:bg-emerald-900/10' : 'bg-red-50 dark:bg-red-900/10'}`}>
                                    <div className="flex items-center space-x-3">
                                        {result.passed ? (
                                            <CheckCircle className="w-6 h-6 text-emerald-500" />
                                        ) : (
                                            <XCircle className="w-6 h-6 text-red-500" />
                                        )}
                                        <h3 className="font-bold text-gray-900 dark:text-white">{result.courseId.title}</h3>
                                    </div>
                                    <span className={`text-2xl font-black ${result.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {result.percentage.toFixed(0)}%
                                    </span>
                                </div>
                                <div className="p-6 flex-grow">
                                    <div className="space-y-3 mb-6">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400 font-medium">Module:</span>
                                            <span className="text-gray-900 dark:text-white font-bold">{result.moduleId.title}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400 font-medium">Evaluation:</span>
                                            <span className="text-gray-900 dark:text-white font-bold">{result.quizId.title}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400 font-medium">Score:</span>
                                            <span className="text-gray-900 dark:text-white font-bold">{result.marksObtained} / {result.totalMarks}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400 font-medium">Date:</span>
                                            <span className="text-gray-900 dark:text-white font-bold">{new Date(result.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    {result.passed && (
                                        <button
                                            onClick={() => handleDownload(result)}
                                            className="w-full flex items-center justify-center py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:hover:bg-indigo-800/50 dark:text-indigo-300 rounded-xl font-bold transition-colors border border-indigo-200 dark:border-indigo-700/50"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Download Report
                                        </button>
                                    )}
                                </div>

                                {/* HIDDEN TEMPLATE FOR PDF GENERATION */}
                                <div id={`certificate-${result._id}`} style={{ display: 'none' }} className="w-[800px] h-[600px] bg-white text-black p-12 relative overflow-hidden font-sans border-[16px] border-indigo-900">
                                    {/* Watermark */}
                                    <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                                        <Award className="w-96 h-96 text-indigo-900" />
                                    </div>

                                    <div className="relative z-10 h-full flex flex-col justify-between">
                                        <div className="text-center border-b-2 border-indigo-100 pb-8">
                                            <h1 className="text-5xl font-black text-indigo-900 uppercase tracking-widest mb-2">Smart.Study</h1>
                                            <p className="text-indigo-600 font-bold tracking-widest">CERTIFICATE OF ACHIEVEMENT</p>
                                        </div>

                                        <div className="text-center space-y-6">
                                            <p className="text-gray-500 text-lg">This certifies that</p>
                                            <h2 className="text-5xl font-bold text-gray-900 italic border-b-2 border-gray-200 inline-block px-12 pb-2">{userInfo.name}</h2>
                                            <p className="text-gray-500 text-lg">has successfully completed the evaluation for</p>
                                            <h3 className="text-3xl font-black text-indigo-800">{result.courseId.title} - {result.moduleId.title}</h3>
                                            <div className="mt-8 inline-block bg-indigo-50 border border-indigo-100 rounded-2xl p-6">
                                                <p className="text-xl font-bold text-gray-700">Final Score: <span className="text-3xl font-black text-emerald-600">{result.percentage.toFixed(2)}%</span></p>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-end border-t-2 border-indigo-100 pt-8 mt-12">
                                            <div className="text-center">
                                                <p className="font-bold text-gray-800 text-lg">{new Date(result.createdAt).toLocaleDateString()}</p>
                                                <p className="text-sm text-gray-500 uppercase tracking-wider border-t border-gray-300 mt-2 pt-2 w-48 mx-auto">Date of Completion</p>
                                            </div>

                                            <div className="text-center">
                                                <div className="h-12 w-48 flex items-center justify-center">
                                                    <Award className="w-10 h-10 text-indigo-300" />
                                                </div>
                                                <p className="text-sm text-gray-500 uppercase tracking-wider border-t border-gray-300 mt-2 pt-2 w-48 mx-auto">Smart.Study Faculty</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default StudentResultsView;
