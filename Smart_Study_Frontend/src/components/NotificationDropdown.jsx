import { useState, useEffect, useRef } from 'react';
import { Bell, Check, Info, AlertTriangle, Trophy } from 'lucide-react';
import api from '../services/api';

const NotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchNotifications();

        // Close dropdown when clicking outside
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
            };
            const { data } = await api.get('/notifications', config).catch(() => ({ data: [] }));
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.read).length);
        } catch (error) {
            console.error('Error fetching notifications component:', error);
        }
    };

    const markAsRead = async (id) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
            };
            await api.put(`/notifications/${id}/read`, {}, config).catch(() => { });
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark read', error);
        }
    };

    const getIconInfo = (type) => {
        switch (type) {
            case 'alert': return { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' };
            case 'achievement': return { icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30' };
            case 'reminder': return { icon: Info, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' };
            default: return { icon: Bell, color: 'text-indigo-500', bg: 'bg-indigo-100 dark:bg-indigo-900/30' };
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
            >
                <Bell className="h-6 w-6 text-gray-500 dark:text-gray-300" />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white dark:border-slate-900"></span>
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-indigo-500/10 border border-gray-100 dark:border-slate-700 z-50 overflow-hidden transform origin-top-right transition-all">
                    <div className="px-4 py-3 bg-gray-50 dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Notifications</h3>
                        <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full">
                            {unreadCount} new
                        </span>
                    </div>

                    <div className="max-h-96 overflow-y-auto w-full">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 dark:text-slate-400 text-sm">
                                You're all caught up! No notifications right now.
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100 dark:divide-slate-700/50">
                                {notifications.map((notification) => {
                                    const { icon: Icon, color, bg } = getIconInfo(notification.type);
                                    return (
                                        <div
                                            key={notification._id}
                                            className={`p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors flex gap-4 ${!notification.read ? 'bg-indigo-50/30 dark:bg-indigo-900/10' : ''}`}
                                        >
                                            <div className={`p-2 rounded-xl h-10 w-10 flex-shrink-0 flex items-center justify-center ${bg}`}>
                                                <Icon className={`h-5 w-5 ${color}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm tracking-tight ${!notification.read ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-200'}`}>
                                                    {notification.title}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                                                    {notification.message}
                                                </p>
                                                <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-2 font-medium">
                                                    {new Date(notification.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            {!notification.read && (
                                                <button
                                                    onClick={() => markAsRead(notification._id)}
                                                    className="flex-shrink-0 h-6 w-6 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900/40 flex items-center justify-center text-indigo-500 transition-colors"
                                                    title="Mark as read"
                                                >
                                                    <Check className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
