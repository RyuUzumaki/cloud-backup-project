import { useEffect, useState } from 'react';
import { useStorage } from '../../contexts/StorageContext';
import { Loader2, RefreshCw, FileArchive, ArchiveRestore } from 'lucide-react';

const RecycleBinList = () => {
  const { files, loading, fetchFiles, restoreFile } = useStorage();
  const [restoringId, setRestoringId] = useState(null);

  // Fetch ONLY the deleted files when this mounts (true = fetch trash)
  useEffect(() => {
    fetchFiles(true);
  }, [fetchFiles]);

  const handleRestore = async (fileId) => {
    setRestoringId(fileId);
    await restoreFile(fileId);
    setRestoringId(null);
  };

  // Loading State
  if (loading && files.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-red-500 dark:text-red-400 animate-spin transition-colors duration-300" />
        <p className="text-gray-500 dark:text-gray-400 font-medium animate-pulse transition-colors duration-300">Scanning recycle bin...</p>
      </div>
    );
  }

  // Empty State (No deleted files)
  if (files.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
        <div className="w-20 h-20 bg-gray-100 dark:bg-gray-900 rounded-full flex items-center justify-center border border-gray-200 dark:border-gray-700 shadow-sm dark:shadow-soft transition-colors duration-300">
          <RefreshCw className="w-10 h-10 text-gray-400 dark:text-gray-600 transition-colors duration-300" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white transition-colors duration-300">Your trash is empty</h3>
          <p className="text-sm text-gray-500 mt-1 transition-colors duration-300">Deleted files will appear here for recovery.</p>
        </div>
      </div>
    );
  }

  // Populated List State
  return (
    <div className="w-full flex flex-col h-full relative z-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700/50 transition-colors duration-300">
        <div className="flex items-center space-x-2">
          <FileArchive className="w-5 h-5 text-red-500 dark:text-red-400 transition-colors duration-300" />
          <h2 className="text-lg font-bold text-gray-900 dark:text-white transition-colors duration-300">Deleted Items</h2>
        </div>
        <span className="text-xs font-medium bg-red-50 dark:bg-red-500/10 px-3 py-1 rounded-full text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 transition-colors duration-300">
          {files.length} {files.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {/* The List */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
        {files.map((file) => {
          const isRestoring = restoringId === file.id;
          const sizeMB = (file.file_size_kb / 1024).toFixed(2);
          const deletedDate = new Date(file.deleted_at).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
          });

          return (
            <div 
              key={file.id} 
              className={`group flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-xl transition-all duration-300
                ${isRestoring ? 'opacity-50 pointer-events-none scale-95' : 'hover:border-red-300 dark:hover:border-red-500/50 hover:bg-gray-100 dark:hover:bg-gray-900'}
              `}
            >
              <div className="flex flex-col truncate pr-4">
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-300 line-through decoration-red-400 dark:decoration-red-500/50 truncate transition-colors duration-300" title={file.file_name}>
                  {file.file_name}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-500 font-medium mt-1 transition-colors duration-300">
                  {sizeMB} MB • Deleted on {deletedDate}
                </span>
              </div>

              <button
                onClick={() => handleRestore(file.id)}
                disabled={isRestoring}
                title="Restore to Vault"
                className="flex items-center space-x-2 px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-400/10 border border-gray-200 dark:border-gray-600 hover:border-green-300 dark:hover:border-green-400/30 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 flex-shrink-0"
              >
                {isRestoring ? (
                  <Loader2 className="w-4 h-4 animate-spin text-green-600 dark:text-green-400" />
                ) : (
                  <>
                    <ArchiveRestore className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider hidden sm:block">Restore</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecycleBinList;