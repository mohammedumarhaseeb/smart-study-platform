import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LayoutList, CheckCircle, XCircle } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const QuizView = () => {
    const { moduleId } = useParams();
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);

    // Quiz state
    const [answers, setAnswers] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'student') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchQuiz();
        }
    }, [navigate, moduleId]);

    const fetchQuiz = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get(`/quizzes/${moduleId}/quiz`, config);
            setQuiz(data);
            setAnswers(data.questions.map(q => ({ questionId: q._id, selectedOption: '' })));
            setLoading(false);
        } catch (error) {
            console.error('Error fetching quiz', error);
            setLoading(false);
        }
    };

    const handleOptionSelect = (qId, option) => {
        setAnswers(answers.map(ans =>
            ans.questionId === qId ? { ...ans, selectedOption: option } : ans
        ));
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        // Ensure all questions are answered
        if (answers.some(a => a.selectedOption === '')) {
            alert('Please answer all questions before submitting.');
            return;
        }

        try {
            setSubmitting(true);
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await api.post(`/quizzes/${quiz._id}/submit`, { answers }, config);
            setResult(data);
            setSubmitting(false);
        } catch (error) {
            console.error('Error submitting quiz', error);
            alert('Failed to submit quiz.');
            setSubmitting(false);
        }
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white">Loading Evaluation...</div>;

    if (!quiz) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white flex-col gap-4">
        <h2 className="text-xl font-bold">No evaluation found for this module.</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold" onClick={() => navigate(-1)}>Go Back</button>
    </div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-blue-600 dark:bg-blue-900 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <LayoutList className="h-6 w-6 text-blue-100" />
                            <span className="font-bold text-xl tracking-tight hidden sm:block">Knowledge Check</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <ThemeToggle />
                            {!result && (
                                <button onClick={() => navigate(-1)} className="text-sm font-bold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                                    Exit
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {result ? (
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden animate-in zoom-in fade-in duration-500 text-center p-12">
                        {result.passed ? (
                            <CheckCircle className="w-24 h-24 text-emerald-500 mx-auto mb-6" />
                        ) : (
                            <XCircle className="w-24 h-24 text-red-500 mx-auto mb-6" />
                        )}
                        <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-2">
                            {result.passed ? 'Evaluation Passed!' : 'Evaluation Failed'}
                        </h2>
                        <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 font-medium">
                            You scored {result.marksObtained} out of {result.totalMarks}
                        </p>

                        <div className="inline-block bg-gray-50 dark:bg-slate-900 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 mb-8 mx-auto w-full max-w-md">
                            <div className="flex justify-between items-center mb-4">
                                <span className="font-bold text-gray-600 dark:text-gray-400">Final Score:</span>
                                <span className={`text-2xl font-black ${result.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                                    {result.percentage}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-3">
                                <div className={`${result.passed ? 'bg-emerald-500' : 'bg-red-500'} h-3 rounded-full transition-all duration-1000`} style={{ width: `${result.percentage}%` }}></div>
                            </div>
                            <p className="text-xs font-bold text-gray-400 dark:text-gray-500 mt-3 text-left">
                                Required to pass: {quiz.passingPercentage}%
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => navigate('/student/courses')}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-transform hover:scale-105 shadow-md flex items-center justify-center"
                            >
                                Return to MY ASSIGNMENT
                            </button>
                            {!result.passed && (
                                <button
                                    onClick={() => { setResult(null); setAnswers(quiz.questions.map(q => ({ questionId: q._id, selectedOption: '' }))); }}
                                    className="bg-transparent border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 px-8 py-3 rounded-xl font-bold transition-all"
                                >
                                    Retry Evaluation
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="mb-8 border-b border-gray-200 dark:border-slate-700 pb-8">
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">{quiz.title}</h1>
                            <div className="flex gap-4 mb-4">
                                <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-bold flex items-center">
                                    {quiz.questions.length} Questions
                                </span>
                                <span className="bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 px-3 py-1 rounded-full text-xs font-bold flex items-center">
                                    {quiz.passingPercentage}% to pass
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-1.5 mt-6">
                                <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${(answers.filter(a => a.selectedOption !== '').length / quiz.questions.length) * 100}%` }}></div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-12">
                            {quiz.questions.map((q, qIndex) => {
                                const currentAnswer = answers.find(a => a.questionId === q._id)?.selectedOption;
                                return (
                                    <div key={q._id} className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] dark:shadow-none border border-transparent dark:border-slate-700/50">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-start">
                                            <span className="text-blue-600 dark:text-blue-400 mr-3 shrink-0">{qIndex + 1}.</span>
                                            <span className="leading-snug">{q.questionText}</span>
                                        </h3>
                                        <div className="space-y-3">
                                            {q.options.map((opt, oIndex) => {
                                                const isSelected = currentAnswer === opt;
                                                return (
                                                    <label
                                                        key={oIndex}
                                                        className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected
                                                            ? 'border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-900/20 shadow-sm'
                                                            : 'border-gray-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-slate-500 hover:bg-gray-50/50 dark:hover:bg-slate-700/50'
                                                            }`}
                                                    >
                                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-4 shrink-0 transition-colors ${isSelected ? 'border-blue-600 dark:border-blue-400' : 'border-gray-300 dark:border-gray-600'
                                                            }`}>
                                                            {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-400"></div>}
                                                        </div>
                                                        <input
                                                            type="radio"
                                                            className="hidden"
                                                            name={`question-${q._id}`}
                                                            value={opt}
                                                            onChange={() => handleOptionSelect(q._id, opt)}
                                                        />
                                                        <span className={`text-base font-medium ${isSelected ? 'text-blue-900 dark:text-blue-100' : 'text-gray-700 dark:text-gray-300'}`}>
                                                            {opt}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}

                            <div className="flex justify-end pt-8 pb-16">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black text-lg transition-transform hover:-translate-y-1 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                                >
                                    {submitting ? 'Evaluating...' : 'Submit Final Answers'}
                                </button>
                            </div>
                        </form>
                    </>
                )}
            </main>
        </div>
    );
};

export default QuizView;
