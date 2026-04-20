import React, { useState, useEffect } from 'react';
import { Clock, Activity, CalendarDays, Zap, Award } from 'lucide-react';
import { Pie } from 'react-chartjs-2';
import api from '../services/api';

const ActivityTrackerWidget = ({ userId }) => {
    const [activityData, setActivityData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return;
        const fetchActivity = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
                const { data } = await api.get(`/student/activity/${userId}`, config);
                setActivityData(data);
            } catch (error) {
                console.error("Failed to fetch activity data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchActivity();
    }, [userId]);

    if (loading) return <div className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm animate-pulse">Loading activity...</div>;
    if (!activityData) return null;

    const { lastLogin, totalStudyTime, averageStudyTimePerDay, mostUsedActivityType, recentSessions, currentStreak, consistencyScore } = activityData;

    // Aggregate types for Pie Chart
    const typeDistribution = { Reading: 0, Coding: 0, Revision: 0 };
    recentSessions.forEach(s => {
        if (typeDistribution[s.activityType] !== undefined) {
             typeDistribution[s.activityType]++;
        } else {
             typeDistribution[s.activityType] = 1;
        }
    });

    const pieData = {
        labels: Object.keys(typeDistribution),
        datasets: [{
            data: Object.values(typeDistribution),
            backgroundColor: ['#3b82f6', '#10b981', '#f59e0b'],
            borderWidth: 0,
        }]
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700 overflow-hidden text-gray-800 dark:text-gray-100">
            <div className="p-5 border-b border-gray-100 dark:border-slate-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700/50 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-indigo-500" />
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">My Activity Tracker</h3>
                </div>
                <div className="flex items-center space-x-1 text-sm bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full font-medium">
                    <Zap className="h-4 w-4" fill="currentColor" />
                    <span>{currentStreak} Day Streak</span>
                </div>
            </div>

            <div className="p-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center"><Clock className="w-3 h-3 mr-1"/> Total Study Time</p>
                        <p className="font-bold text-xl">{totalStudyTime} <span className="text-sm font-normal text-gray-500">mins</span></p>
                    </div>
                    <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center"><CalendarDays className="w-3 h-3 mr-1"/> Daily Avg</p>
                        <p className="font-bold text-xl">{averageStudyTimePerDay} <span className="text-sm font-normal text-gray-500">mins/day</span></p>
                    </div>
                    <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center"><Activity className="w-3 h-3 mr-1"/> Top Activity</p>
                        <p className="font-bold text-xl">{mostUsedActivityType}</p>
                    </div>
                    <div className="bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/40 p-4 rounded-lg border border-amber-200 dark:border-amber-700/50">
                        <p className="text-xs text-amber-700 dark:text-amber-400 mb-1 flex items-center"><Award className="w-3 h-3 mr-1"/> Consistency Score</p>
                        <p className="font-bold text-xl text-amber-600 dark:text-amber-300">{consistencyScore}/100</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-slate-700 pb-2">Activity Types (Recent)</h4>
                        <div className="w-48 h-48 mx-auto flex items-center justify-center">
                            {recentSessions.length > 0 ? (
                                <Pie data={pieData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
                            ) : (
                                <p className="text-sm text-gray-400">No recent activities</p>
                            )}
                        </div>
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-slate-700 pb-2">Recent Sessions</h4>
                        {recentSessions.length > 0 ? (
                            <ul className="space-y-3">
                                {recentSessions.map((session, i) => (
                                    <li key={i} className="flex justify-between items-center text-sm">
                                        <div className="flex items-center">
                                            <div className="w-2 h-2 rounded-full mr-2 bg-indigo-500"></div>
                                            <span className="font-medium text-gray-800 dark:text-gray-200 truncate w-32">{session.subject}</span>
                                        </div>
                                        <div className="text-gray-500 dark:text-gray-400 text-xs text-right">
                                            <span className="bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded-full mr-2">{session.activityType}</span>
                                            {session.duration} mins
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-400 italic">No sessions recorded yet.</p>
                        )}
                        <p className="text-xs text-gray-400 mt-4 pt-3 border-t border-gray-50 dark:border-slate-700">
                            Last logged in: {lastLogin ? new Date(lastLogin).toLocaleDateString() : 'Unknown'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActivityTrackerWidget;
