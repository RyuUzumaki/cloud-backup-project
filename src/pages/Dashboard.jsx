import { useAuth } from '../contexts/AuthContext';
import { Shield, LogOut } from 'lucide-react';

// We will import these once we build them in the next steps:
import FileUploadZone from '../components/dashboard/FileUploadZone';
import QuotaWidget from '../components/dashboard/QuotaWidget';
import FileList from '../components/dashboard/FileList';

const Dashboard = () => {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-soft">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center border border-gray-700 shadow-glow">
            <Shield className="w-6 h-6 text-yellow-500" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-wide">
            Cloud<span className="text-yellow-500">Vault</span>
          </h1>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Active Session</span>
            <span className="text-sm text-gray-200 font-medium">{user?.email}</span>
          </div>
          <button 
            onClick={signOut}
            className="flex items-center space-x-2 text-sm font-medium text-gray-400 hover:text-white px-3 py-2 rounded-xl hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        
        {/* Left Column: Upload & Quota */}
        <div className="lg:col-span-1 flex flex-col space-y-6">
           {/* Placeholder for FileUploadZone */}
           <FileUploadZone />
           
           {/* Placeholder for QuotaWidget */}
           <QuotaWidget />
        </div>

        {/* Right Column: Active Files List */}
        <div className="lg:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-soft min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
             {/* Subtle background accent */}
             <div className="absolute -top-24 -right-24 w-64 h-64 bg-yellow-500/5 rounded-full blur-[80px] pointer-events-none" />
             
             <FileList />
        </div>

      </main>
    </div>
  );
};

export default Dashboard;