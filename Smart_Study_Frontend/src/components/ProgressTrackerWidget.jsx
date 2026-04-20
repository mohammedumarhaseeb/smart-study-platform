import { BarChart2, CheckCircle, Book } from 'lucide-react';

const ProgressTrackerWidget = ({ progressData }) => {
    if (!progressData || !progressData.courses) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 flex items-center justify-center h-full">
                <p className="text-gray-500 dark:text-gray-400">Loading progress data...</p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 flex flex-col h-full hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                    <BarChart2 className="w-6 h-6 mr-3 text-indigo-500" />
                    Overall Progress
                </h3>
                <div className="bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-sm font-bold">
                    {progressData.overallProgress}% Complete
                </div>
            </div>

            <div className="space-y-6 flex-grow">
                {progressData.courses.length > 0 ? (
                    progressData.courses.map((course) => (
                        <div key={course.courseId} className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-xl border border-gray-100 dark:border-slate-700/50">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="font-bold text-gray-800 dark:text-gray-100 truncate max-w-[70%]">{course.courseName}</h4>
                                <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                                    course.status === 'Completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                    course.status === 'In Progress' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                    'bg-gray-200 text-gray-600 dark:bg-slate-700 dark:text-gray-300'
                                }`}>
                                    {course.status}
                                </span>
                            </div>
                            
                            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">
                                <span className="flex items-center"><Book className="w-3 h-3 mr-1" /> {course.completedModules} / {course.totalModules} Modules</span>
                                <span>{course.progressPercentage}%</span>
                            </div>

                            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                                <div 
                                    className={`h-2.5 rounded-full ${course.progressPercentage === 100 ? 'bg-green-500' : 'bg-indigo-500'}`} 
                                    style={{ width: `${course.progressPercentage}%` }}
                                ></div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center p-6 text-gray-500 dark:text-slate-400">
                        No active courses currently assigned.
                    </div>
                )}
            </div>

            {/* Quizzes overview */}
            <div className="mt-6 pt-5 border-t border-gray-100 dark:border-slate-700 flex justify-between items-center bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-xl">
                <div className="flex items-center">
                    <CheckCircle className="w-8 h-8 text-blue-500 mr-3" />
                    <div>
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-200">Quizzes Attempted</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Across all courses</p>
                    </div>
                </div>
                <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
                    {progressData.quizzesAttempted} <span className="text-lg text-gray-400 font-medium">/ {progressData.totalQuizzesAvailable}</span>
                </div>
            </div>
        </div>
    );
};

export default ProgressTrackerWidget;
