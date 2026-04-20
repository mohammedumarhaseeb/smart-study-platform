import { useState, useEffect } from 'react';
import { Target, Trophy, Flame, Moon, Pickaxe, CheckCircle2, ChevronRight, PlusCircle } from 'lucide-react';
import api from '../services/api';

const GamificationWidget = () => {
    const [goals, setGoals] = useState([]);
    const [badges, setBadges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };

            // Check for new badges and then fetch goals/badges
            await api.post('/gamification/check-badges', {}, config).catch(() => { });

            const [goalsRes, badgesRes] = await Promise.all([
                api.get('/gamification/goals', config).catch(() => ({ data: [] })),
                api.get('/gamification/badges', config).catch(() => ({ data: [] }))
            ]);

            setGoals(goalsRes.data);
            setBadges(badgesRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching gamification data:', error);
            setLoading(false);
        }
    };

    const getBadgeIcon = (iconName) => {
        switch (iconName) {
            case 'BrainCircuit': return <Flame className="h-6 w-6 text-orange-500" />;
            case 'Moon': return <Moon className="h-6 w-6 text-indigo-400" />;
            case 'Target': return <Target className="h-6 w-6 text-emerald-500" />;
            case 'Pickaxe': return <Pickaxe className="h-6 w-6 text-amber-500" />;
            default: return <Trophy className="h-6 w-6 text-yellow-500" />;
        }
    };

    if (loading) return <div className="animate-pulse h-64 bg-gray-100 dark:bg-slate-800 rounded-2xl"></div>;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700 w-full">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                    <Trophy className="h-6 w-6 mr-3 text-yellow-500" />
                    Achievements & Goals
                </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Badges Section */}
                <div>
                    <h4 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-4">Your Badges ({badges.length})</h4>
                    {badges.length > 0 ? (
                        <div className="grid grid-cols-2 gap-3">
                            {badges.slice(0, 4).map((badge) => (
                                <div key={badge._id} className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 border border-yellow-100 dark:border-yellow-900/30 rounded-xl p-3 flex flex-col items-center text-center group transition-all hover:scale-105">
                                    <div className="h-12 w-12 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center mb-2 group-hover:shadow-md transition-shadow">
                                        {getBadgeIcon(badge.icon)}
                                    </div>
                                    <span className="text-xs font-bold text-gray-900 dark:text-gray-100 leading-tight">{badge.name}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-32 rounded-xl bg-gray-50 dark:bg-slate-900/50 border border-dashed border-gray-200 dark:border-slate-700 flex flex-col items-center justify-center text-gray-400 dark:text-slate-500">
                            <Target className="h-8 w-8 mb-2 opacity-50" />
                            <span className="text-sm font-medium">Log study sessions to earn badges!</span>
                        </div>
                    )}
                </div>

                {/* Active Goals Section */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Active Goals</h4>
                        <button className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center transition-colors">
                            <PlusCircle className="h-3 w-3 mr-1" /> New
                        </button>
                    </div>

                    {goals.filter(g => g.status === 'active').length > 0 ? (
                        <div className="space-y-3">
                            {goals.filter(g => g.status === 'active').map(goal => {
                                const progress = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
                                return (
                                    <div key={goal._id} className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl p-4 shadow-sm">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm font-bold text-gray-900 dark:text-white truncate pr-4">{goal.title}</span>
                                            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 capitalize">{goal.type}</span>
                                        </div>
                                        <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2 mb-2 overflow-hidden">
                                            <div
                                                className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full transition-all duration-1000 ease-out"
                                                style={{ width: `${progress}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between text-xs font-medium text-gray-500 dark:text-slate-400">
                                            <span>{goal.currentValue} / {goal.targetValue} hrs</span>
                                            <span>{progress}%</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="h-32 rounded-xl bg-gray-50 dark:bg-slate-900/50 border border-dashed border-gray-200 dark:border-slate-700 flex flex-col items-center justify-center text-gray-400 dark:text-slate-500">
                            <CheckCircle2 className="h-8 w-8 mb-2 opacity-50" />
                            <span className="text-sm font-medium">No active goals. Set one up!</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GamificationWidget;
