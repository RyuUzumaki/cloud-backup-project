import { Link } from 'react-router-dom';
import { Trash2, ArrowLeft } from 'lucide-react';

// We will import this in the next step:
// import RecycleBinList from '../components/trash/RecycleBinList';

const Trash = () => {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col p-4 sm:p-6 lg:p-8">
      
      {/* Header & Navigation */}
      <div className="max-w-5xl mx-auto w-full mb-8 flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center border border-red-500/20 shadow-soft">
            <Trash2 className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Recycle Bin</h1>
            <p className="text-sm text-gray-400">Files here can be restored to your active vault.</p>
          </div>
        </div>

        <Link 
          to="/"
          className="flex items-center space-x-2 text-sm font-medium text-gray-400 hover:text-yellow-500 transition-colors focus:outline-none bg-gray-800 px-4 py-2 rounded-xl border border-gray-700 hover:border-yellow-500/50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Vault</span>
        </Link>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-soft relative overflow-hidden">
        {/* Subtle background accent */}
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-red-500/5 rounded-full blur-[80px] pointer-events-none" />
        
        {/* Placeholder for the RecycleBinList component */}
        <div className="w-full h-full min-h-[400px] flex items-center justify-center border-2 border-dashed border-gray-700 rounded-xl">
            <p className="text-gray-500 text-sm font-medium animate-pulse">[ RecycleBinList Component ]</p>
        </div>
      </main>

    </div>
  );
};

export default Trash;