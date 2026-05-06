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
        <Loader2 className="w-10 h-10 text-red-500 animate-spin" />
        <p className="text-muted-foreground font-medium animate-pulse">Scanning recycle bin...</p>
      </div>
    );
  }

  // Empty State (No deleted files)
  if (files.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center border border-border shadow-sm">
          <RefreshCw className="w-10 h-10 text-muted-foreground opacity-50" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-card-foreground">Your trash is empty</h3>
          <p className="text-sm text-muted-foreground mt-1">Deleted files will appear here for recovery.</p>
        </div>
      </div>
    );
  }

  // Populated List State
  return (
    <div className="w-full flex flex-col h-full relative z-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
        <div className="flex items-center space-x-2">
          <FileArchive className="w-5 h-5 text-red-500" />
          <h2 className="text-lg font-bold text-card-foreground">Deleted Items</h2>
        </div>
        <span className="text-xs font-medium bg-red-500/10 px-3 py-1 rounded-full text-red-600 border border-red-500/20">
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
              className={`group flex items-center justify-between p-4 bg-muted/30 border border-border rounded-xl transition-all duration-300
                ${isRestoring ? 'opacity-50 pointer-events-none scale-95' : 'hover:border-red-500/50 hover:bg-muted/50'}
              `}
            >
              <div className="flex flex-col truncate pr-4">
                <span className="text-sm font-semibold text-card-foreground line-through decoration-red-500/40 truncate" title={file.file_name}>
                  {file.file_name}
                </span>
                <span className="text-xs text-muted-foreground font-medium mt-1">
                  {sizeMB} MB • Deleted on {deletedDate}
                </span>
              </div>

              <button
                onClick={() => handleRestore(file.id)}
                disabled={isRestoring}
                title="Restore to Vault"
                className="flex items-center space-x-2 px-3 py-1.5 bg-card text-card-foreground hover:text-green-600 hover:bg-green-500/10 border border-border hover:border-green-500/30 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-green-500 flex-shrink-0"
              >
                {isRestoring ? (
                  <Loader2 className="w-4 h-4 animate-spin text-green-600" />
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