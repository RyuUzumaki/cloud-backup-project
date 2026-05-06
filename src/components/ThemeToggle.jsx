import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`p-2.5 rounded-xl transition-all duration-300 flex items-center justify-center border
        ${theme === 'dark'
          // State: Dark Mode. Button represents intent to switch to Light Mode.
          // Hover: Bright Yellow.
          ? 'bg-gray-900 border-gray-700 text-gray-400 hover:text-yellow-400 hover:border-yellow-400/50 hover:bg-yellow-400/10 hover:shadow-[0_0_15px_rgba(250,204,21,0.2)]'
          
          // State: Light Mode. Button represents intent to switch to Dark Mode.
          // Hover: Blacker.
          : 'bg-white border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-gray-200 hover:border-gray-900 shadow-sm hover:shadow-md'
        }
      `}
      title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 transition-transform duration-500 hover:rotate-90" />
      ) : (
        <Moon className="w-5 h-5 transition-transform duration-500 hover:-rotate-12" />
      )}
    </button>
  );
}