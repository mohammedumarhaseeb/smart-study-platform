import { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle, ShieldCheck, Target, ArrowUpRight, ArrowDownRight, BookOpen } from 'lucide-react';
import api from '../services/api';

const AdvancedAnalyticsWidget = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get('/analytics/advanced', config).catch(() => ({ data: null }));
            setAnalytics(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching advanced analytics:', error);
            setLoading(false);
        }
    };

    if (loading) return <div className="animate-pulse h-96 bg-gray-100 dark:bg-slate-800 rounded-2xl w-full"></div>;

    // Fallback if no data
    if (!analytics) return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 w-full flex flex-col items-center justify-center text-gray-500">
            <TrendingUp className="h-8 w-8 mb-4 opacity-50" />
            <p>Log more study sessions to unlock Advanced Analytics.</p>
        </div>
    );

    const { riskAssessment, strongSubjects, weakSubjects, yoyGrowth } = analytics;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700 w-full">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                    <TrendingUp className="h-6 w-6 mr-3 text-indigo-500" />
                    Advanced AI Insights
                </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* 1. Risk Prediction Engine */}
                <div className={`col-span-1 rounded-2xl p-5 border flex flex-col ${riskAssessment.status === 'High' ? 'bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-900/30' :
                        riskAssessment.status === 'Medium' ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-900/30' :
                            'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-900/30'
                    }`}>
                    <div className="flex justify-between items-start mb-4">
                        <h4 className={`text-sm font-bold uppercase tracking-wider ${riskAssessment.status === 'High' ? 'text-red-700 dark:text-red-400' :
                                riskAssessment.status === 'Medium' ? 'text-amber-700 dark:text-amber-400' :
                                    'text-emerald-700 dark:text-emerald-400'
                            }`}>Academic Risk</h4>
                        {riskAssessment.status === 'High' ? <AlertTriangle className="h-6 w-6 text-red-500" /> : <ShieldCheck className="h-6 w-6 text-emerald-500" />}
                    </div>

                    <div className="flex items-end mb-4">
                        <span className={`text-4xl font-extrabold ${riskAssessment.status === 'High' ? 'text-red-600 dark:text-red-400' :
                                riskAssessment.status === 'Medium' ? 'text-amber-600 dark:text-amber-400' :
                                    'text-emerald-600 dark:text-emerald-400'
                            }`}>{riskAssessment.status}</span>
                        <span className={`text-sm ml-2 pb-1 font-medium ${riskAssessment.status === 'High' ? 'text-red-500/70' :
                                riskAssessment.status === 'Medium' ? 'text-amber-500/70' :
                                    'text-emerald-500/70'
                            }`}>Score: {riskAssessment.score}/100</span>
                    </div>

                    <div className="mt-auto">
                        {riskAssessment.reasons.length > 0 ? (
                            <ul className="space-y-2">
                                {riskAssessment.reasons.map((r, i) => (
                                    <li key={i} className={`text-xs font-semibold leading-tight flex items-start ${riskAssessment.status === 'High' ? 'text-red-800 dark:text-red-300' :
                                            riskAssessment.status === 'Medium' ? 'text-amber-800 dark:text-amber-300' :
                                                'text-emerald-800 dark:text-emerald-300'
                                        }`}><Target className="h-3 w-3 mr-1.5 mt-0.5 flex-shrink-0" />{r}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center">
                                <Target className="h-3 w-3 mr-1.5" /> No immediate risks detected.
                            </p>
                        )}
                    </div>
                </div>

                {/* 2. Subject Strengths & Weaknesses */}
                <div className="col-span-1 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/50">
                    <h4 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-4">Performance Profile</h4>

                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2 flex items-center">
                                <ArrowUpRight className="h-3 w-3 mr-1" /> Strongest Subjects
                            </p>
                            {strongSubjects && strongSubjects.length > 0 ? strongSubjects.map(s => (
                                <div key={s.subject} className="flex justify-between items-center mb-1.5 bg-white dark:bg-slate-800 p-2 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate pr-2 flex items-center"><BookOpen className="h-3 w-3 mr-2 text-emerald-500" />{s.subject}</span>
                                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{Math.round(s.average)}%</span>
                                </div>
                            )) : <p className="text-xs text-gray-400 text-center py-2 border border-dashed rounded-lg border-gray-200 dark:border-slate-700">Need more data</p>}
                        </div>

                        <div>
                            <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-2 flex items-center">
                                <ArrowDownRight className="h-3 w-3 mr-1" /> Needs Attention
                            </p>
                            {weakSubjects && weakSubjects.length > 0 ? weakSubjects.map(s => (
                                <div key={s.subject} className="flex justify-between items-center mb-1.5 bg-white dark:bg-slate-800 p-2 rounded-lg border border-red-100 dark:border-red-900/30">
                                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate pr-2 flex items-center"><BookOpen className="h-3 w-3 mr-2 text-red-400" />{s.subject}</span>
                                    <span className="text-xs font-bold text-red-600 dark:text-red-400">{Math.round(s.average)}%</span>
                                </div>
                            )) : <p className="text-xs text-gray-400 text-center py-2 border border-dashed rounded-lg border-gray-200 dark:border-slate-700">Not enough data</p>}
                        </div>
                    </div>
                </div>

                {/* 3. YoY Growth Trend */}
                <div className="col-span-1 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/10 dark:to-purple-900/10">
                    <h4 className="text-sm font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider mb-4">Trajectory</h4>

                    <div className="relative h-40 w-full flex items-end justify-between space-x-2 pt-4">
                        {/* CSS Bar Chart Simulation for YoY Growth */}
                        {yoyGrowth && yoyGrowth.length > 0 ? yoyGrowth.map((year, index) => {
                            const actualHeight = year.actualScore ? `${year.actualScore}%` : '0%';
                            const projHeight = `${year.projectedScore}%`;
                            return (
                                <div key={index} className="flex flex-col items-center flex-1 h-full justify-end group">
                                    <div className="w-full relative h-[120px] flex items-end justify-center">
                                        {/* Projected Background Bar */}
                                        <div className="absolute bottom-0 w-3/4 bg-indigo-200 dark:bg-indigo-800/30 rounded-t-md opacity-50 transition-all" style={{ height: projHeight }}></div>
                                        {/* Actual Bar */}
                                        <div className="absolute bottom-0 w-3/4 bg-indigo-600 dark:bg-indigo-500 rounded-t-md shadow-sm transition-all group-hover:bg-indigo-500 dark:group-hover:bg-indigo-400" style={{ height: actualHeight }}></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-indigo-900 dark:text-indigo-200 mt-2 text-center w-full truncate">{year.year}</span>
                                </div>
                            )
                        }) : (
                            <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-indigo-200 dark:border-indigo-800/50 rounded-xl">
                                <span className="text-xs font-medium text-indigo-400">Not enough data</span>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdvancedAnalyticsWidget;
