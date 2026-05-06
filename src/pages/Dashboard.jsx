import { useAuth } from '../contexts/AuthContext';
import { Shield, LogOut, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import FileUploadZone from '../components/dashboard/FileUploadZone';
import QuotaWidget from '../components/dashboard/QuotaWidget';
import FileList from '../components/dashboard/FileList';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import ThemeToggle from '../components/ThemeToggle';

const Dashboard = () => {
  const { user, signOut } = useAuth();
  
  return (
    <div className="min-h-screen bg-background flex flex-col transition-colors duration-300">
      
      {/* Top Navigation Bar */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm transition-colors duration-300">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center border border-border shadow-sm transition-colors">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-card-foreground tracking-wide">
            Cloud<span className="text-primary">Vault</span>
          </h1>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4">
          <div className="hidden sm:flex flex-col items-end mr-2">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Active Session</span>
            <span className="text-sm text-card-foreground font-medium">{user?.email}</span>
          </div>

          {/* Theme Toggle Button */}
          <ThemeToggle />

          <Link to="/trash" className="flex items-center space-x-2 text-sm font-medium text-red-500 hover:text-red-600 px-3 py-2 rounded-xl hover:bg-red-500/10 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500">
            <Trash2 className="w-4 h-4"/>
            <span className="hidden sm:inline">Trash</span>
          </Link>

          <button
            onClick={signOut}
            className="flex items-center space-x-2 text-sm font-medium text-muted-foreground hover:text-card-foreground px-3 py-2 rounded-xl hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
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
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none transition-colors duration-300" />

          {/* FileList now filling the entire 2-column span */}
          <FileList />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;