import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckSquare, Plus, Save, Trash2 } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const QuizCreation = () => {
    const { moduleId } = useParams();
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [existingQuiz, setExistingQuiz] = useState(null);

    // Form State
    const [quizTitle, setQuizTitle] = useState('');
    const [passingPercentage, setPassingPercentage] = useState(50);
    const [questions, setQuestions] = useState([
        { questionText: '', options: ['', '', '', ''], correctAnswer: '' }
    ]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'faculty') {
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

            if (data) {
                setExistingQuiz(data);
                setQuizTitle(data.title);
                setPassingPercentage(data.passingPercentage);
                setQuestions(data.questions);
            }
            setLoading(false);
        } catch (error) {
            // 404 means no quiz exists yet, which is fine
            if (error.response?.status !== 404) {
                console.error('Error fetching quiz', error);
            }
            setLoading(false);
        }
    };

    const handleQuestionChange = (index, field, value) => {
        const updatedQs = [...questions];
        updatedQs[index][field] = value;
        setQuestions(updatedQs);
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const updatedQs = [...questions];
        updatedQs[qIndex].options[oIndex] = value;
        setQuestions(updatedQs);
    };

    const addQuestion = () => {
        setQuestions([...questions, { questionText: '', options: ['', '', '', ''], correctAnswer: '' }]);
    };

    const removeQuestion = (index) => {
        const updatedQs = questions.filter((_, i) => i !== index);
        setQuestions(updatedQs.length > 0 ? updatedQs : [{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

            // Basic validation
            for (let q of questions) {
                if (!q.correctAnswer || !q.options.includes(q.correctAnswer)) {
                    alert('Please ensure every question has a correct answer that exactly matches one of the options.');
                    return;
                }
            }

            if (existingQuiz) {
                // Implementing update logic if it exists (assuming a PUT endpoint exists, else we override or show message)
                alert('Quiz already exists. Update capability would be implemented here.');
            } else {
                await api.post(`/quizzes/${moduleId}/quiz`, {
                    title: quizTitle || 'Module Quiz',
                    passingPercentage,
                    questions
                }, config);
                alert('Quiz created successfully!');
                navigate(-1); // Go back
            }
        } catch (error) {
            console.error('Error saving quiz', error);
            alert('Failed to save quiz: ' + (error.response?.data?.message || error.message));
        }
    };

    if (!userInfo || loading) return <div className="min-h-screen flex items-center justify-center dark:bg-slate-900 text-white">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            <nav className="bg-slate-800 dark:bg-slate-950 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-4">
                            <CheckSquare className="h-6 w-6 text-emerald-400" />
                            <span className="font-bold text-xl tracking-tight">Quiz Constructor</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <ThemeToggle />
                            <button onClick={() => navigate(-1)} className="text-sm font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700 bg-emerald-50 dark:bg-emerald-900/10">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                            {existingQuiz ? 'Edit Existing Quiz' : 'Create Module Evaluation'}
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Quiz Title</label>
                                <input
                                    type="text" required
                                    value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50 dark:bg-slate-900 dark:text-white font-medium"
                                    placeholder="e.g. Assessment 1"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Passing Threshold (%)</label>
                                <input
                                    type="number" min="0" max="100" required
                                    value={passingPercentage} onChange={(e) => setPassingPercentage(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-gray-50 dark:bg-slate-900 dark:text-white font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-8">
                            {questions.map((q, qIndex) => (
                                <div key={qIndex} className="bg-gray-50 dark:bg-slate-900 rounded-2xl p-6 relative border border-gray-200 dark:border-slate-700">
                                    <div className="absolute top-4 right-4 flex space-x-2">
                                        <div className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs font-bold px-3 py-1 rounded-full">
                                            Q {qIndex + 1}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeQuestion(qIndex)}
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="mb-6 mt-2">
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Question Text</label>
                                        <textarea
                                            required rows="2"
                                            value={q.questionText} onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                                            placeholder="What is..."
                                        ></textarea>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        {q.options.map((opt, oIndex) => (
                                            <div key={oIndex} className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <span className="text-gray-500 dark:text-gray-400 font-bold text-sm">{String.fromCharCode(65 + oIndex)}.</span>
                                                </div>
                                                <input
                                                    type="text" required
                                                    value={opt} onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                                    className="w-full pl-8 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                                                    placeholder="Option text"
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Correct Answer (Must match an option exactly)</label>
                                        <select
                                            required
                                            value={q.correctAnswer} onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-800 text-gray-900 dark:text-white font-medium"
                                        >
                                            <option value="" disabled>Select the correct answer</option>
                                            {q.options.map((opt, i) => (
                                                opt.trim() !== '' && <option key={i} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 flex flex-col sm:flex-row justify-between gap-4">
                            <button
                                type="button"
                                onClick={addQuestion}
                                className="flex items-center justify-center bg-transparent border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 px-6 py-3 rounded-xl font-bold transition-all"
                            >
                                <Plus className="w-5 h-5 mr-2" />
                                Add Another Question
                            </button>
                            <button
                                type="submit"
                                className="flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md"
                            >
                                <Save className="w-5 h-5 mr-2" />
                                Save Complete Quiz
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default QuizCreation;
