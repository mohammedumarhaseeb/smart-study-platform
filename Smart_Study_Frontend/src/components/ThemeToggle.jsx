import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

const ThemeToggle = () => {
    const { isDarkMode, toggleTheme } = useContext(ThemeContext);

    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full transition-all duration-300 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
            aria-label="Toggle Dark Mode"
        >
            {isDarkMode ? (
                <Moon className="w-5 h-5 text-indigo-400 animate-fade-in" />
            ) : (
                <Sun className="w-5 h-5 text-amber-500 animate-fade-in" />
            )}
        </button>
    );
};

export default ThemeToggle;
