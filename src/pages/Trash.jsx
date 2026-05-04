import { useEffect } from 'react';
import { useStorage } from '../contexts/StorageContext';
import { useAuth } from '../contexts/AuthContext';
import { Trash2, AlertTriangle, ArrowLeft, RefreshCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Trash() {
  const { files, fetchFiles, restoreFile, deletePermanently, emptyTrash, loading } = useStorage();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch only trashed files when this page loads
  useEffect(() => {
    fetchFiles(true);
  }, [fetchFiles]);

  // Filter local state to only show trashed items
  const trashedFiles = files.filter(f => f.deleted_at !== null);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col p-6 md:p-12">
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
        
        {/* Header Navigation */}
        <div className="flex items-center justify-between">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center text-gray-400 hover:text-yellow-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </button>

          {trashedFiles.length > 0 && (
            <button 
              onClick={emptyTrash}
              className="flex items-center bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-2 rounded-lg hover:bg-red-500/20 transition-colors"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Empty Trash
            </button>
          )}
        </div>

        {/* Trash Container */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-soft">
          <div className="p-6 border-b border-gray-800 bg-gray-800/30 flex items-center space-x-3">
            <Trash2 className="w-6 h-6 text-red-400" />
            <h2 className="text-xl font-bold text-gray-200">Recycle Bin</h2>
          </div>

          <div className="p-2">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Loading trash...</div>
            ) : trashedFiles.length === 0 ? (
              <div className="p-12 text-center text-gray-500 flex flex-col items-center">
                <Trash2 className="h-12 w-12 mb-4 text-gray-700" />
                <p>Your trash is empty.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-800">
                {trashedFiles.map((file) => (
                  <li key={file.id} className="p-4 flex items-center justify-between hover:bg-gray-800/30 rounded-lg transition-colors group">
                    <div>
                      <p className="text-sm font-medium text-gray-200">{file.file_name}</p>
                      <p className="text-xs text-gray-500">{file.file_size_kb} KB</p>
                    </div>
                    
                    <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => restoreFile(file.id)}
                        className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-800 rounded-lg transition-colors"
                        title="Restore"
                      >
                        <RefreshCcw className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deletePermanently(file.id, file.storage_path)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
                        title="Delete Permanently"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}