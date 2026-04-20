import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, Clock, Plus, Trash2, Edit2, X, Check } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';
import NotificationDropdown from '../components/NotificationDropdown';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const StudentTimetable = () => {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    // Form State
    const [formData, setFormData] = useState({ id: null, subject: '', day: 'Monday', startTime: '09:00', endTime: '10:00' });
    const [formMessage, setFormMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        if (!user || user.role !== 'student') {
            navigate('/login');
        } else {
            setUserInfo(user);
            fetchTimetable(user);
        }
    }, [navigate]);

    const fetchTimetable = async (user) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await api.get(`/timetable/${user._id}`, config);
            setEntries(data);
        } catch (error) {
            console.error('Failed to fetch timetable', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenForm = (entry = null) => {
        if (entry) {
            setFormData({ id: entry._id, subject: entry.subject, day: entry.day, startTime: entry.startTime, endTime: entry.endTime });
        } else {
            setFormData({ id: null, subject: '', day: 'Monday', startTime: '09:00', endTime: '10:00' });
        }
        setFormMessage('');
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.subject || !formData.startTime || !formData.endTime) {
            setFormMessage('Please fill all fields');
            return;
        }

        setIsSaving(true);
        setFormMessage('');
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const payload = { ...formData };
            delete payload.id;

            if (formData.id) {
                const { data } = await api.put(`/timetable/update/${formData.id}`, payload, config);
                setEntries(entries.map(ent => ent._id === data._id ? data : ent));
            } else {
                const { data } = await api.post('/timetable/create', payload, config);
                setEntries([...entries, data]);
            }
            setShowForm(false);
        } catch (error) {
            setFormMessage('Failed to save entry');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this timetable entry?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await api.delete(`/timetable/delete/${id}`, config);
            setEntries(entries.filter(ent => ent._id !== id));
        } catch (error) {
            alert('Failed to delete entry');
        }
    };

    const getEntriesForDay = (day) => {
        return entries
            .filter(ent => ent.day === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white">Loading Timetable...</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col transition-colors duration-500">
            {/* Nav */}
            <nav className="bg-indigo-600 dark:bg-indigo-900 text-white shadow-lg transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-2">
                            <BookOpen className="h-6 w-6 text-indigo-100" />
                            <span className="font-bold text-xl tracking-tight cursor-pointer" onClick={() => navigate('/student-dashboard')}>Smart.Study</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <button onClick={() => navigate('/student-dashboard')} className="text-sm font-medium hover:text-indigo-200 transition-colors">Dashboard</button>
                            <div className="flex items-center space-x-3">
                                <NotificationDropdown />
                                <ThemeToggle />
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center">
                            <Calendar className="w-8 h-8 mr-3 text-indigo-500" />
                            Study Timetable
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Plan your week and stay on top of your subjects.</p>
                    </div>
                    <button
                        onClick={() => handleOpenForm()}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center shadow-lg transition-transform transform hover:-translate-y-0.5"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Add Schedule
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                    {DAYS.map(day => (
                        <div key={day} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col min-h-[300px]">
                            <div className="bg-indigo-50 dark:bg-indigo-900/30 p-3 text-center border-b border-indigo-100 dark:border-indigo-900/50">
                                <h3 className="font-bold text-indigo-800 dark:text-indigo-200 truncate">{day}</h3>
                            </div>
                            <div className="p-3 flex-grow flex flex-col gap-3">
                                {getEntriesForDay(day).length === 0 ? (
                                    <div className="text-xs text-center text-gray-400 dark:text-gray-500 mt-4 italic">No schedule</div>
                                ) : (
                                    getEntriesForDay(day).map(entry => (
                                        <div key={entry._id} className="bg-blue-50/50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 rounded-lg p-3 group relative">
                                            <div className="font-bold text-sm text-gray-800 dark:text-gray-200 mb-1 truncate pr-6">{entry.subject}</div>
                                            <div className="flex items-center text-xs font-medium text-gray-500 dark:text-gray-400">
                                                <Clock className="w-3 h-3 mr-1" />
                                                {entry.startTime} - {entry.endTime}
                                            </div>
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1 bg-white dark:bg-slate-700 p-1 rounded-md shadow-sm border border-gray-200 dark:border-slate-600">
                                                <button onClick={() => handleOpenForm(entry)} className="p-1 text-blue-600 hover:bg-blue-50 rounded dark:text-blue-400 dark:hover:bg-blue-900/50"><Edit2 className="w-3 h-3" /></button>
                                                <button onClick={() => handleDelete(entry._id)} className="p-1 text-red-600 hover:bg-red-50 rounded dark:text-red-400 dark:hover:bg-red-900/50"><Trash2 className="w-3 h-3" /></button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {/* Modal Form */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {formData.id ? 'Edit Schedule' : 'New Schedule'}
                            </h2>
                            <button onClick={handleCloseForm} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><X className="w-6 h-6" /></button>
                        </div>
                        <div className="p-6">
                            {formMessage && <div className="mb-4 text-sm font-medium text-red-600 bg-red-50 p-3 rounded-lg">{formMessage}</div>}
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                                    <input 
                                        type="text" 
                                        value={formData.subject}
                                        onChange={e => setFormData({...formData, subject: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                        placeholder="e.g. Mathematics"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Day</label>
                                    <select 
                                        value={formData.day}
                                        onChange={e => setFormData({...formData, day: e.target.value})}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                    >
                                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Start Time</label>
                                        <input 
                                            type="time" 
                                            value={formData.startTime}
                                            onChange={e => setFormData({...formData, startTime: e.target.value})}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">End Time</label>
                                        <input 
                                            type="time" 
                                            value={formData.endTime}
                                            onChange={e => setFormData({...formData, endTime: e.target.value})}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="pt-4 flex justify-end space-x-3">
                                    <button type="button" onClick={handleCloseForm} className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
                                    <button type="submit" disabled={isSaving} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-colors disabled:opacity-50 flex items-center">
                                        <Check className="w-5 h-5 mr-2" />
                                        {isSaving ? 'Saving...' : 'Save'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentTimetable;
