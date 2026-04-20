import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Trophy, Activity, Target, Clock, AlertTriangle, CheckCircle2,
    MinusCircle, Users, ArrowLeft, Search, Filter, TrendingUp,
    Star, Award, Zap, BarChart2, Medal, BookOpen, GraduationCap,
    Building2, ChevronDown, X, RefreshCw
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

/* ───────── tiny helpers ───────── */
const StatusBadge = ({ status }) => {
    const map = {
        Active:   { cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', icon: <Activity size={11} className="mr-1" /> },
        Moderate: { cls: 'bg-amber-100   text-amber-700   dark:bg-amber-900/40   dark:text-amber-300',   icon: <MinusCircle size={11} className="mr-1" /> },
        Low:      { cls: 'bg-red-100     text-red-700     dark:bg-red-900/40     dark:text-red-300',     icon: <AlertTriangle size={11} className="mr-1" /> },
    };
    const cfg = map[status] || map.Low;
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.cls}`}>
            {cfg.icon}{status}
        </span>
    );
};

const MiniBar = ({ value, color }) => (
    <div className="flex items-center gap-2 min-w-[110px]">
        <div className="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-1.5">
            <div className={`${color} h-1.5 rounded-full`} style={{ width: `${Math.min(value, 100)}%` }} />
        </div>
        <span className="text-xs font-semibold w-9 text-right text-gray-700 dark:text-gray-300">{value}%</span>
    </div>
);

const StatCard = ({ icon: Icon, label, value, sub, gradient, iconBg }) => (
    <div className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-md ${gradient}`}>
        <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
        <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center mb-3`}>
            <Icon className="w-5 h-5 text-white" />
        </div>
        <p className="text-xs font-medium opacity-70">{label}</p>
        <p className="text-2xl font-extrabold mt-0.5">{value}</p>
        {sub && <p className="text-xs opacity-60 mt-0.5">{sub}</p>}
    </div>
);

const TopPodium = ({ students }) => {
    if (students.length < 2) return null;
    const order = [1, 0, 2];
    const cfgs = [
        { h: 'h-16', bg: 'bg-slate-400', label: '🥈 2nd' },
        { h: 'h-24', bg: 'bg-amber-400', label: '🥇 1st' },
        { h: 'h-12', bg: 'bg-orange-400', label: '🥉 3rd' },
    ];
    return (
        <div className="flex items-end justify-center gap-3 pt-4 pb-1">
            {order.map((idx, pos) => {
                const s = students[idx];
                if (!s) return null;
                const c = cfgs[pos];
                return (
                    <div key={s._id} className="flex flex-col items-center gap-1">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center text-white font-extrabold text-base shadow-md">
                            {s.name.charAt(0).toUpperCase()}
                        </div>
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 max-w-[72px] text-center truncate">{s.name}</p>
                        <p className="text-[10px] text-gray-400">{s.finalScore}pts</p>
                        <div className={`w-16 ${c.h} ${c.bg} rounded-t-lg flex items-center justify-center`}>
                            <span className="text-[10px] font-bold text-white">{c.label}</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

/* ───────── filter pill ───────── */
const FilterPill = ({ label, value, onClear }) => (
    <span className="inline-flex items-center gap-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold px-2.5 py-1 rounded-full">
        {label}: {value}
        <button onClick={onClear} className="hover:text-red-500 transition-colors ml-0.5">
            <X size={11} />
        </button>
    </span>
);

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════ */
const ClassroomDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser]                   = useState(null);
    const [data, setData]                   = useState(null);
    const [loading, setLoading]             = useState(true);
    const [refreshing, setRefreshing]       = useState(false);
    const [error, setError]                 = useState('');

    // ── hero filters (section-wise)
    const [selYear, setSelYear]             = useState('');
    const [selSection, setSelSection]       = useState('');
    const [selDept, setSelDept]             = useState('');
    const [heroFiltersApplied, setHeroFiltersApplied] = useState(false);

    // ── table filters
    const [statusFilter, setStatusFilter]   = useState('All');
    const [searchFilter, setSearchFilter]   = useState('');
    const [sortBy, setSortBy]               = useState('rank');

    /* ─ fetch ─ */
    const fetchData = useCallback(async (year = '', section = '', department = '', showSpinner = true) => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) { navigate('/login'); return; }
        if (showSpinner) setLoading(true); else setRefreshing(true);
        setError('');
        try {
            const params = new URLSearchParams();
            if (year)       params.append('year', year);
            if (section)    params.append('section', section);
            if (department) params.append('department', department);
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data: res } = await api.get(`/classroom/dashboard?${params.toString()}`, config);
            setData(res);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load data.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [navigate]);

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) { navigate('/login'); return; }
        setUser(userInfo);
        fetchData();
    }, [navigate, fetchData]);

    // ── Debounced auto-filter — triggers re-fetch 300ms after any filter change
    const classroomDebounce = useRef(null);
    useEffect(() => {
        if (!user) return;
        clearTimeout(classroomDebounce.current);
        classroomDebounce.current = setTimeout(() => {
            fetchData(selYear, selSection, selDept, false);
            setHeroFiltersApplied(!!(selYear || selSection || selDept));
        }, 300);
        return () => clearTimeout(classroomDebounce.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selYear, selSection, selDept, user]);

    const handleClearFilters = () => {
        setSelYear(''); setSelSection(''); setSelDept('');
        // auto-filter useEffect will pick up the reset
    };

    /* ── loading ── */
    if (loading || !user) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 gap-4">
            <div className="w-14 h-14 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">Loading Classroom Analytics…</p>
        </div>
    );

    if (error || !data) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
            <div className="text-center">
                <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                <p className="text-lg font-semibold text-gray-700 dark:text-gray-200">{error || 'No data.'}</p>
                <button onClick={() => fetchData()} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Retry</button>
            </div>
        </div>
    );

    const { leaderboard = [], classAverages = { completion: 0, quiz: 0 }, activeCount = 0, moderateCount = 0, lowCount = 0, totalStudents = 0, filterOptions = {}, filters = {} } = data || {};
    const { years = [], sections = [], departments = [] } = filterOptions;
    const studentStats = user.role === 'student' ? leaderboard.find(s => s._id === user._id) : null;

    /* table filtering */
    let filtered = leaderboard.filter(s => {
        const byStatus = statusFilter === 'All' || s.status === statusFilter;
        const q = searchFilter.toLowerCase();
        const bySearch = !q || s.name.toLowerCase().includes(q) || String(s.rollNo).toLowerCase().includes(q);
        return byStatus && bySearch;
    });
    if (sortBy === 'completion') filtered = [...filtered].sort((a, b) => b.courseCompletion - a.courseCompletion);
    else if (sortBy === 'quiz') filtered = [...filtered].sort((a, b) => b.quizAverageScore - a.quizAverageScore);
    else if (sortBy === 'time') filtered = [...filtered].sort((a, b) => b.studyTimeHours - a.studyTimeHours);

    /* chart data */
    const top5 = leaderboard.slice(0, 5);
    const barData = {
        labels: top5.map(s => s.name.split(' ')[0]),
        datasets: [
            { label: 'Completion %', data: top5.map(s => s.courseCompletion), backgroundColor: 'rgba(99,102,241,0.85)', borderRadius: 6 },
            { label: 'Quiz %',       data: top5.map(s => s.quizAverageScore), backgroundColor: 'rgba(16,185,129,0.85)',  borderRadius: 6 },
        ],
    };
    const barOpts = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 10, font: { size: 11 } } }, title: { display: false } },
        scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => `${v}%` }, grid: { color: 'rgba(0,0,0,0.05)' } }, x: { grid: { display: false } } },
    };
    const doughnutData = {
        labels: ['Active', 'Moderate', 'Low'],
        datasets: [{ data: [activeCount, moderateCount, lowCount], backgroundColor: ['#10b981', '#f59e0b', '#ef4444'], borderWidth: 0, hoverOffset: 8 }],
    };
    const doughnutOpts = { responsive: true, maintainAspectRatio: false, cutout: '72%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 12, font: { size: 11 } } } } };

    const studyTimeLeader   = [...leaderboard].sort((a, b) => b.studyTimeHours - a.studyTimeHours)[0];
    const bestQuizStudent   = [...leaderboard].sort((a, b) => b.quizAverageScore - a.quizAverageScore)[0];

    /* active filter pills */
    const activeFilterPills = [
        filters.year       && { key: 'year',       label: 'Year',       value: filters.year },
        filters.section    && { key: 'section',     label: 'Section',    value: filters.section },
        filters.department && { key: 'department',  label: 'Department', value: filters.department },
    ].filter(Boolean);

    /* classroom label */
    const classroomLabel = [
        filters.department && `Dept: ${filters.department}`,
        filters.year       && `Year ${filters.year}`,
        filters.section    && `Section ${filters.section}`,
    ].filter(Boolean).join(' · ') || 'All Students';

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-500">

            {/* ══ NAVBAR ══ */}
            <nav className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white shadow-lg sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate(user.role === 'faculty' ? '/faculty-dashboard' : '/student-dashboard')}
                            className="flex items-center gap-1.5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition text-sm font-medium">
                            <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                        <span className="w-px h-5 bg-white/20" />
                        <div className="flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-amber-300" />
                            <span className="font-bold">Classroom Dashboard</span>
                            {heroFiltersApplied && (
                                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full text-indigo-100">{classroomLabel}</span>
                            )}
                        </div>
                    </div>
                    <span className="text-sm text-indigo-200 hidden sm:block">
                        {user.role === 'faculty' ? `👨‍🏫 Prof. ${user.name}` : `👨‍🎓 ${user.name}`}
                    </span>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">

                {/* ══ HERO SECTION WITH CLASSROOM FILTER ══ */}
                <div className="relative rounded-3xl overflow-hidden mb-7 shadow-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white">
                    <div className="absolute inset-0 bg-black/10" />
                    <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-400/10 rounded-full blur-2xl" />

                    <div className="relative z-10 px-7 pt-8 pb-6">
                        {/* Title row */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div>
                                <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                                    <Zap className="w-3 h-3 text-amber-300" fill="currentColor" /> Live Analytics
                                </div>
                                <h1 className="text-3xl font-extrabold">Global Classroom Dashboard</h1>
                                <p className="text-indigo-100 text-sm mt-1 max-w-lg">
                                    Real-time rankings based on course completion, quiz performance, and study consistency.
                                    {heroFiltersApplied && <span className="font-semibold text-white ml-1">Viewing: {classroomLabel}</span>}
                                </p>
                            </div>
                            {studentStats && (
                                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20 text-center min-w-[130px]">
                                    <Trophy className="w-7 h-7 text-amber-300 mx-auto mb-1" fill="currentColor" />
                                    <p className="text-xs opacity-80">Your Rank</p>
                                    <p className="text-3xl font-extrabold">#{studentStats.rank}</p>
                                    <p className="text-xs opacity-60">Score: {studentStats.finalScore}</p>
                                </div>
                            )}
                        </div>

                        {/* ── Filter Panel ── */}
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-indigo-200 mb-3 flex items-center gap-1.5">
                                <Filter className="w-3.5 h-3.5" /> Filter by Classroom
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                                {/* Department */}
                                <div className="relative">
                                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
                                    <select
                                        value={selDept}
                                        onChange={e => setSelDept(e.target.value)}
                                        className="w-full pl-9 pr-8 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/40 appearance-none cursor-pointer"
                                    >
                                        <option value="">All Departments</option>
                                        {departments.map(d => <option key={d} value={d} className="text-gray-900">{d}</option>)}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
                                </div>

                                {/* Year */}
                                <div className="relative">
                                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
                                    <select
                                        value={selYear}
                                        onChange={e => setSelYear(e.target.value)}
                                        className="w-full pl-9 pr-8 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/40 appearance-none cursor-pointer"
                                    >
                                        <option value="">All Years</option>
                                        {years.length > 0
                                            ? years.map(y => <option key={y} value={y} className="text-gray-900">Year {y}</option>)
                                            : ['1','2','3','4'].map(y => <option key={y} value={y} className="text-gray-900">Year {y}</option>)
                                        }
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
                                </div>

                                {/* Section */}
                                <div className="relative">
                                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
                                    <select
                                        value={selSection}
                                        onChange={e => setSelSection(e.target.value)}
                                        className="w-full pl-9 pr-8 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/40 appearance-none cursor-pointer"
                                    >
                                        <option value="">All Sections</option>
                                        {sections.length > 0
                                            ? sections.map(s => <option key={s} value={s} className="text-gray-900">Section {s}</option>)
                                            : ['A','B','C','D'].map(s => <option key={s} value={s} className="text-gray-900">Section {s}</option>)
                                        }
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
                                </div>
                            </div>

                            {/* Active filter pills + Clear button */}
                            <div className="flex gap-3 items-center flex-wrap mt-1">
                                {refreshing && (
                                    <span className="flex items-center gap-1.5 text-xs text-white/70">
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Updating results…
                                    </span>
                                )}
                                {heroFiltersApplied && (
                                    <button onClick={handleClearFilters} className="flex items-center gap-1.5 px-4 py-2 bg-white/10 border border-white/20 text-white text-sm font-medium rounded-xl hover:bg-white/20 transition">
                                        <X className="w-3.5 h-3.5" /> Clear Filters
                                    </button>
                                )}
                                {activeFilterPills.map(p => (
                                    <FilterPill key={p.key} label={p.label} value={p.value}
                                        onClear={() => {
                                            if (p.key === 'year') setSelYear('');
                                            if (p.key === 'section') setSelSection('');
                                            if (p.key === 'department') setSelDept('');
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ══ STAT CARDS ══ */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
                    <StatCard icon={Users}        label="Students in View"    value={totalStudents}                  sub={heroFiltersApplied ? classroomLabel : 'all enrolled'}    gradient="bg-gradient-to-br from-indigo-500 to-indigo-700"  iconBg="bg-indigo-400/50" />
                    <StatCard icon={CheckCircle2} label="Avg. Completion"     value={`${classAverages.completion}%`} sub="course progression"                                       gradient="bg-gradient-to-br from-emerald-500 to-teal-600"    iconBg="bg-emerald-400/50" />
                    <StatCard icon={Award}        label="Avg. Quiz Score"     value={`${classAverages.quiz}%`}       sub="formative assessment"                                     gradient="bg-gradient-to-br from-amber-500 to-orange-600"    iconBg="bg-amber-400/50" />
                    <StatCard icon={Activity}     label="Active"              value={activeCount}                    sub={`${moderateCount} moderate · ${lowCount} low`}            gradient="bg-gradient-to-br from-purple-500 to-pink-600"    iconBg="bg-purple-400/50" />
                </div>

                {/* ══ CHARTS ROW ══ */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-7">
                    {/* Bar */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-5">
                        <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-1">
                            <BarChart2 className="w-4 h-4 text-indigo-500" /> Top 5 Performers
                        </h3>
                        <p className="text-xs text-gray-400 mb-4">Completion vs Quiz comparison</p>
                        <div className="h-52">
                            {totalStudents > 0
                                ? <Bar data={barData} options={barOpts} />
                                : <p className="text-center text-gray-400 pt-16 text-sm">No data for this filter</p>}
                        </div>
                    </div>

                    {/* Doughnut */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 flex flex-col">
                        <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                            <TrendingUp className="w-4 h-4 text-emerald-500" /> Activity Status
                        </h3>
                        <div className="h-44">
                            <Doughnut data={doughnutData} options={doughnutOpts} />
                        </div>
                        <div className="grid grid-cols-3 gap-1 mt-3 text-center text-xs">
                            {[['Active', activeCount, 'text-emerald-600'], ['Moderate', moderateCount, 'text-amber-600'], ['Low', lowCount, 'text-red-500']].map(([l, v, cls]) => (
                                <div key={l}>
                                    <p className={`text-xl font-extrabold ${cls}`}>{v}</p>
                                    <p className="text-gray-500 dark:text-gray-400">{l}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ══ PODIUM + HIGHLIGHTS ══ */}
                {leaderboard.length >= 3 && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-7">
                        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-5">
                            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-1">
                                <Medal className="w-4 h-4 text-amber-500" /> Top Podium
                                {heroFiltersApplied && <span className="font-normal text-xs text-gray-400">— {classroomLabel}</span>}
                            </h3>
                            <TopPodium students={leaderboard} />
                        </div>

                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl shadow-sm border border-indigo-100 dark:border-indigo-800/50 p-5 flex flex-col justify-between">
                            <div>
                                <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Star className="w-4 h-4 text-amber-500" fill="currentColor" /> Class Highlights
                                </h3>
                                <p className="text-xs text-gray-400 mt-0.5">{classroomLabel}</p>
                            </div>
                            <div className="space-y-3 mt-4">
                                {[
                                    { label: '🏆 Top Scorer',          name: leaderboard[0]?.name,              sub: `${leaderboard[0]?.finalScore ?? 0} weighted pts` },
                                    { label: '⏱ Most Study Hours',    name: studyTimeLeader?.name,             sub: `${(studyTimeLeader?.studyTimeHours ?? 0).toFixed(1)} hrs` },
                                    { label: '📝 Best Quiz Performer', name: bestQuizStudent?.name,             sub: `${bestQuizStudent?.quizAverageScore ?? 0}% avg` },
                                ].map(({ label, name, sub }) => (
                                    <div key={label} className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-xs text-gray-400">{label}</p>
                                            <p className="font-bold text-gray-900 dark:text-white text-sm">{name || '—'}</p>
                                        </div>
                                        <span className="text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full whitespace-nowrap">{sub}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ══ LEADERBOARD TABLE ══ */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-amber-500" />
                                Student Leaderboard
                                <span className="text-sm font-normal text-gray-400">({filtered.length} of {totalStudents})</span>
                            </h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                {heroFiltersApplied ? `Showing: ${classroomLabel}` : 'All students · Ranked by weighted performance score'}
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
                            {/* Search */}
                            <div className="relative flex-1 sm:w-48">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search student…"
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={searchFilter}
                                    onChange={e => setSearchFilter(e.target.value)}
                                />
                            </div>
                            {/* Status */}
                            <div className="relative">
                                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <select
                                    className="pl-9 pr-3 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                                    value={statusFilter}
                                    onChange={e => setStatusFilter(e.target.value)}
                                >
                                    <option value="All">All Statuses</option>
                                    <option value="Active">Active</option>
                                    <option value="Moderate">Moderate</option>
                                    <option value="Low">Low Check-In</option>
                                </select>
                            </div>
                            {/* Sort */}
                            <div className="relative">
                                <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <select
                                    className="pl-9 pr-3 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-lg text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                                    value={sortBy}
                                    onChange={e => setSortBy(e.target.value)}
                                >
                                    <option value="rank">Sort: Overall Rank</option>
                                    <option value="completion">Sort: Completion</option>
                                    <option value="quiz">Sort: Quiz Score</option>
                                    <option value="time">Sort: Study Time</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="text-xs uppercase font-bold tracking-wider text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-900/40 border-b border-gray-100 dark:border-slate-700">
                                <tr>
                                    <th className="px-5 py-3">Rank</th>
                                    <th className="px-5 py-3">Student</th>
                                    <th className="px-5 py-3">Roll No</th>
                                    <th className="px-5 py-3">Dept · Year · Sec</th>
                                    <th className="px-5 py-3 w-36">Completion</th>
                                    <th className="px-5 py-3 w-36">Quiz Avg</th>
                                    <th className="px-5 py-3">Study Time</th>
                                    <th className="px-5 py-3">Score</th>
                                    <th className="px-5 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50 text-sm">
                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan="9" className="px-5 py-12 text-center text-gray-400 dark:text-slate-500">
                                            No students match your filters.
                                        </td>
                                    </tr>
                                )}
                                {filtered.map((student, i) => {
                                    const isMe   = student._id === user._id;
                                    const isTop3 = student.rank <= 3;
                                    return (
                                        <tr key={student._id}
                                            className={`transition-colors ${
                                                isMe   ? 'bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-500' :
                                                isTop3 ? 'bg-amber-50/40 dark:bg-amber-900/10 hover:bg-amber-50 dark:hover:bg-amber-900/20' :
                                                         'hover:bg-gray-50/60 dark:hover:bg-slate-700/30'
                                            }`}>
                                            <td className="px-5 py-3.5 font-bold text-lg">
                                                {student.rank === 1 ? '🥇' : student.rank === 2 ? '🥈' : student.rank === 3 ? '🥉'
                                                    : <span className="text-sm text-gray-400 font-semibold">#{student.rank}</span>}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                        {student.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900 dark:text-white leading-tight">{student.name}</p>
                                                        {isMe && <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded font-bold">You</span>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 font-mono text-xs text-gray-500 dark:text-gray-400">{student.rollNo}</td>
                                            <td className="px-5 py-3.5">
                                                <div className="text-xs text-gray-500 dark:text-gray-400 space-y-0.5">
                                                    {student.department !== 'N/A' && <p><span className="font-medium text-gray-700 dark:text-gray-300">{student.department}</span></p>}
                                                    <p className="flex gap-1 flex-wrap">
                                                        {student.year !== 'N/A' && <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded text-[10px] font-semibold">Yr {student.year}</span>}
                                                        {student.section !== 'N/A' && <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded text-[10px] font-semibold">Sec {student.section}</span>}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5"><MiniBar value={student.courseCompletion} color="bg-indigo-500" /></td>
                                            <td className="px-5 py-3.5"><MiniBar value={student.quizAverageScore} color="bg-emerald-500" /></td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                    <span className="font-medium text-gray-700 dark:text-gray-300">
                                                        {student.studyTimeHours > 0 ? `${student.studyTimeHours.toFixed(1)}h` : <span className="text-gray-400">—</span>}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className="font-extrabold text-gray-900 dark:text-white">{student.finalScore}</span>
                                                <span className="text-gray-400 text-xs ml-1">/100</span>
                                            </td>
                                            <td className="px-5 py-3.5"><StatusBadge status={student.status} /></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="h-10" />
            </main>
        </div>
    );
};

export default ClassroomDashboard;
