import { useState, useEffect } from 'react';
import { BookMarked, ExternalLink, FileText, Video, Github, Link as LinkIcon, Download } from 'lucide-react';
import api from '../services/api';

const StudyMaterialsWidget = () => {
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        fetchMaterials();
    }, []);

    const fetchMaterials = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` } };
            const { data } = await api.get('/materials', config).catch(() => ({ data: [] }));
            setMaterials(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching materials:', error);
            setLoading(false);
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'pdf': return <FileText className="h-5 w-5 text-red-500" />;
            case 'video': return <Video className="h-5 w-5 text-blue-500" />;
            case 'repository': return <Github className="h-5 w-5 text-gray-700 dark:text-gray-300" />;
            default: return <LinkIcon className="h-5 w-5 text-indigo-500" />;
        }
    };

    const categories = ['All', 'Core', 'Skill', 'Interview Prep'];
    const filteredMaterials = filter === 'All' ? materials : materials.filter(m => m.category === filter);

    if (loading) return <div className="animate-pulse h-64 bg-gray-100 dark:bg-slate-800 rounded-2xl"></div>;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-slate-700 w-full h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                    <BookMarked className="h-6 w-6 mr-3 text-indigo-500" />
                    Study Materials Library
                </h3>
            </div>

            {/* Filters */}
            <div className="flex space-x-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${filter === cat
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                                : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* List */}
            <div className="flex-grow overflow-y-auto pr-2 space-y-3 max-h-80">
                {filteredMaterials.length > 0 ? (
                    filteredMaterials.map((material) => (
                        <div key={material._id} className="group flex items-start justify-between p-4 rounded-xl border border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/50 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors">
                            <div className="flex items-start space-x-4">
                                <div className="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700">
                                    {getTypeIcon(material.type)}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">{material.title}</h4>
                                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-1">{material.description || material.subject}</p>
                                    <div className="mt-2 flex items-center space-x-2">
                                        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-sm ${material.category === 'Core' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                material.category === 'Skill' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                    'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                                            }`}>
                                            {material.category}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <a
                                href={material.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                            >
                                <ExternalLink className="h-5 w-5" />
                            </a>
                        </div>
                    ))
                ) : (
                    <div className="h-full min-h-[150px] flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl">
                        <Download className="h-8 w-8 text-gray-400 mb-3 opacity-50" />
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No materials found for '{filter}'.</p>
                        <p className="text-xs text-gray-500 dark:text-slate-500 mt-1">Check back later for newly uploaded faculty resources.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudyMaterialsWidget;
