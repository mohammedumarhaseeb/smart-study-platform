import { useState, useEffect } from 'react';
import { Target, Plus, CheckCircle2, Circle, Trash2, Calendar, Clock, BookOpen, Presentation } from 'lucide-react';
import api from '../services/api';

const GoalsWidget = () => {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newGoal, setNewGoal] = useState({ title: '', type: 'weekly', targetValue: '', deadline: '' });

    useEffect(() => {
        fetchGoals();
    }, []);

    const fetchGoals = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get('/goals', config).catch(() => ({ data: [] }));
            setGoals(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching goals:', error);
            setLoading(false);
        }
    };

    const handleAddGoal = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            // Ensure deadline is properly formatted Date
            const payload = { ...newGoal, targetValue: Number(newGoal.targetValue) };
            const { data } = await api.post('/goals', payload, config);
            setGoals([...goals, data]);
            setShowAddModal(false);
            setNewGoal({ title: '', type: 'weekly', targetValue: '', deadline: '' });
        } catch (error) {
            console.error('Error adding goal:', error);
        }
    };

    const toggleGoalStatus = async (goal) => {
        try {
            const newStatus = goal.status === 'completed' ? 'active' : 'completed';
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.put(`/goals/${goal._id}`, { status: newStatus }, config);
            setGoals(goals.map(g => g._id === data._id ? data : g));
        } catch (error) {
            console.error('Error updating goal:', error);
        }
    };

    const deleteGoal = async (id) => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            await api.delete(`/goals/${id}`, config);
            setGoals(goals.filter(g => g._id !== id));
        } catch (error) {
            console.error('Error deleting goal:', error);
        }
    };

    const getIconForType = (type) => {
        switch (type) {
            case 'daily': return <Clock className="h-4 w-4" />;
            case 'weekly': return <Calendar className="h-4 w-4" />;
            case 'semester': return <Presentation className="h-4 w-4" />;
            case 'subject': return <BookOpen className="h-4 w-4" />;
            default: return <Target className="h-4 w-4" />;
        }
    };

    const calculateProgress = (goal) => {
        if (goal.status === 'completed') return 100;
        if (!goal.targetValue) return 0;
        return Math.min(Math.round((goal.currentValue / goal.targetValue) * 100), 100);
    };

    if (loading) return <div className="animate-pulse h-64 bg-gray-100 dark:bg-slate-800 rounded-2xl w-full"></div>;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700 w-full h-full flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center mb-6 relative z-10">
                <div className="flex items-center">
                    <div className="p-2 mr-3 rounded-lg bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400">
                        <Target className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Active Goals</h3>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-800/50 transition-colors"
                >
                    <Plus className="h-5 w-5" />
                </button>
            </div>

            {/* Goals List */}
            <div className="flex-grow overflow-y-auto pr-2 space-y-4 max-h-80 scrollbar-hide relative z-10">
                {goals.length === 0 ? (
                    <div className="h-full min-h-[150px] flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl">
                        <Target className="h-8 w-8 text-gray-400 mb-3 opacity-50" />
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No active goals found.</p>
                        <p className="text-xs text-gray-500 dark:text-slate-500 mt-1">Set a new goal to start tracking your progress!</p>
                    </div>
                ) : (
                    goals.map(goal => {
                        const progress = calculateProgress(goal);
                        const isCompleted = goal.status === 'completed';

                        return (
                            <div key={goal._id} className={`group flex items-start justify-between p-4 rounded-xl border ${isCompleted ? 'bg-green-50/50 border-green-100 dark:bg-green-900/10 dark:border-green-900/30' : 'bg-gray-50 border-gray-100 dark:bg-slate-750/50 dark:border-slate-700'} hover:shadow-sm transition-all relative overflow-hidden`}>
                                {/* Progress background fill */}
                                <div
                                    className={`absolute left-0 top-0 bottom-0 opacity-10 ${isCompleted ? 'bg-green-500' : 'bg-indigo-500'} dark:opacity-20 transition-all duration-1000 ease-out`}
                                    style={{ width: `${progress}%` }}
                                ></div>

                                <div className="flex items-start space-x-3 relative z-10 w-full">
                                    <button
                                        onClick={() => toggleGoalStatus(goal)}
                                        className={`mt-0.5 flex-shrink-0 ${isCompleted ? 'text-green-500' : 'text-gray-400 hover:text-indigo-500'} transition-colors`}
                                    >
                                        {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                                    </button>

                                    <div className="flex-grow">
                                        <h4 className={`text-sm font-bold ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-900 dark:text-white'}`}>
                                            {goal.title}
                                        </h4>

                                        <div className="flex items-center space-x-3 mt-1.5">
                                            <span className="flex items-center text-xs text-gray-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-full border border-gray-100 dark:border-slate-700">
                                                <span className="mr-1 opacity-70">{getIconForType(goal.type)}</span>
                                                <span className="capitalize">{goal.type}</span>
                                            </span>

                                            <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                                                {goal.currentValue} / {goal.targetValue}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => deleteGoal(goal._id)}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-all"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Add Goal Modal Layer */}
            {showAddModal && (
                <div className="absolute inset-0 z-20 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm p-6 flex flex-col justify-center animate-in fade-in zoom-in-95 duration-200">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Create New Goal</h4>
                    <form onSubmit={handleAddGoal} className="space-y-4">
                        <div>
                            <input
                                type="text"
                                placeholder="E.g., Complete 3 Python Modules"
                                required
                                value={newGoal.title}
                                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <select
                                value={newGoal.type}
                                onChange={(e) => setNewGoal({ ...newGoal, type: e.target.value })}
                                className="px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                            >
                                <option value="daily">Daily Target</option>
                                <option value="weekly">Weekly Goal</option>
                                <option value="semester">Semester Milestone</option>
                                <option value="subject">Subject Specific</option>
                            </select>
                            <input
                                type="number"
                                placeholder="Target Value (e.g., 3)"
                                required
                                min="1"
                                value={newGoal.targetValue}
                                onChange={(e) => setNewGoal({ ...newGoal, targetValue: e.target.value })}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                            />
                        </div>
                        <div>
                            <input
                                type="date"
                                required
                                value={newGoal.deadline}
                                onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                            />
                        </div>
                        <div className="flex space-x-3 pt-2">
                            <button
                                type="submit"
                                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-xl text-sm font-bold shadow-md shadow-indigo-600/20 transition-colors"
                            >
                                Save Goal
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default GoalsWidget;
