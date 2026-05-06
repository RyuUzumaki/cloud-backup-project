import { useAuth } from '../contexts/AuthContext';
import { Shield, LogOut, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import FileUploadZone from '../components/dashboard/FileUploadZone';
import QuotaWidget from '../components/dashboard/QuotaWidget';
import FileList from '../components/dashboard/FileList';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import ThemeToggle from '../components/ThemeToggle'; // NEW: Imported the toggle button

const Dashboard = () => {
  const { user, signOut } = useAuth();
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col transition-colors duration-300">
      
      {/* Top Navigation Bar */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm dark:shadow-soft transition-colors duration-300">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-50 dark:bg-gray-950 rounded-xl flex items-center justify-center border border-gray-200 dark:border-gray-700 shadow-sm dark:shadow-glow transition-colors">
            <Shield className="w-6 h-6 text-yellow-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-wide">
            Cloud<span className="text-yellow-500">Vault</span>
          </h1>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="hidden sm:flex flex-col items-end mr-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Active Session</span>
            <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">{user?.email}</span>
          </div>

          {/* NEW: Theme Toggle Button placed in the navigation */}
          <ThemeToggle />

          <Link to="/trash" className="flex items-center space-x-2 text-sm font-medium text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-600 px-3 py-2 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/10 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500">
            <Trash2 className="w-4 h-4"/>
            <span className="hidden sm:inline">Trash</span>
          </Link>

          <button
            onClick={signOut}
            className="flex items-center space-x-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <LogOut className="w-4 h-4"/>
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-6 md:p-12 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Upload & Quota */}
        <div className="lg:col-span-1 flex flex-col space-y-8">
          <FileUploadZone />
          <QuotaWidget />
          <ActivityFeed />
        </div>

        {/* Right Column: Active Files List */}
        <div className="lg:col-span-2 w-full flex flex-col relative h-full">
          {/* Subtle background accent */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-yellow-500/10 dark:bg-yellow-500/5 rounded-full blur-[80px] pointer-events-none transition-colors duration-300" />

          {/* FileList now has room to breathe and fill the entire 2-column span */}
          <FileList />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;