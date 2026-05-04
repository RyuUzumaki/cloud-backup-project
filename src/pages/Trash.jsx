import { useState, useEffect } from 'react';
import { useStorage } from '../contexts/StorageContext';
import { useAuth } from '../contexts/AuthContext';
import { Trash2, AlertTriangle, ArrowLeft, RefreshCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Trash() {
  const { files, fetchFiles, restoreFile, deletePermanently, emptyTrash, loading } = useStorage();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // New state to control the confirmation modal
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    fetchFiles(true);
  }, [fetchFiles]);

  const trashedFiles = files.filter(f => f.deleted_at !== null);

  // Handler for the actual deletion
  const handleConfirmEmpty = async () => {
    await emptyTrash();
    setIsConfirmOpen(false); // Close modal after deleting
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col p-6 md:p-12 relative">
      
      {/* --- CONFIRMATION MODAL --- */}
      {isConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl p-6 max-w-md w-full animate-in fade-in zoom-in duration-200">
            <div className="flex items-center space-x-3 text-red-500 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-gray-100">Empty Trash?</h3>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Are you absolutely sure? This will permanently delete <strong>{trashedFiles.length}</strong> {trashedFiles.length === 1 ? 'file' : 'files'} from your cloud storage. This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-gray-400 font-medium hover:text-white hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmEmpty}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-medium hover:bg-red-500 shadow-lg shadow-red-500/20 transition-all"
              >
                Yes, Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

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
              onClick={() => setIsConfirmOpen(true)}
              // Upgraded Hover Effect: Fills red and turns text white
              className="flex items-center bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-2 rounded-xl hover:bg-red-500 hover:text-white hover:shadow-lg hover:shadow-red-500/20 transition-all duration-300"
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
                        // You could also add a confirmation for individual files here later if you want!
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