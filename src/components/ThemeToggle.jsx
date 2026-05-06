import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`p-2.5 rounded-xl transition-all duration-300 flex items-center justify-center border bg-card border-border
        ${theme === 'dark'
          // State: Dark Mode. Representing intent to switch to Light (Sun).
          ? 'text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/10 hover:shadow-[0_0_15px_rgba(234,179,8,0.1)]'
          
          // State: Light Mode. Representing intent to switch to Dark (Moon).
          : 'text-muted-foreground hover:text-card-foreground hover:bg-muted hover:border-card-foreground shadow-sm hover:shadow-md'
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