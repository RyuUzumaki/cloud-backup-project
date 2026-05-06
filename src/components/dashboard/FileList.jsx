import { useState, useEffect } from 'react';
import { Search, FolderPlus, Folder as FolderIcon, Trash2 } from 'lucide-react';
import { useStorage } from '../../contexts/StorageContext';
import FileRow from './FileRow';
import FilePreviewModal from './FilePreviewModal';

export default function FileList() {
  // Destructured the necessary context variables
  const { files, folders, currentFolder, navigateToFolder, breadcrumbs, createFolder, deleteFolder, fetchFiles, loading, getFileUrl, moveFile } = useStorage();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [previewFile, setPreviewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [dragOverFolderId, setDragOverFolderId] = useState(null);

  useEffect(() => {
    fetchFiles(false);
  }, [fetchFiles, currentFolder]); // Re-fetch when directory changes

  const filteredFiles = files.filter(file => 
    file.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const filteredFolders = folders.filter(folder => 
    folder.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePreview = async (file) => {
    const url = await getFileUrl(file.storage_path);
    if (url) {
      setPreviewFile(file);
      setPreviewUrl(url);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName.trim());
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  if (loading && files.length === 0 && folders.length === 0) {
    return <div className="text-gray-400 flex items-center justify-center h-full min-h-[400px]">Loading vault contents...</div>;
  }

  return (
    <div className="w-full bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-soft flex flex-col h-full min-h-[500px]">
      
      <div className="p-4 border-b border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-800/30 flex-shrink-0">
        
        {/* REPLACED: Static Text & Go Back Button are now Dynamic Breadcrumbs */}
        <div className="flex items-center space-x-2 overflow-x-auto custom-scrollbar py-1 w-full sm:w-auto">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id || 'root'} className="flex items-center">
              <button
                onClick={() => navigateToFolder(crumb.id === null ? null : crumb)}
                className={`text-lg font-medium transition-colors whitespace-nowrap ${
                  index === breadcrumbs.length - 1 
                    ? 'text-yellow-500 cursor-default' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
                disabled={index === breadcrumbs.length - 1} // Prevent clicking the current folder
              >
                {crumb.name}
              </button>
              
              {/* Show separator if not the last item */}
              {index < breadcrumbs.length - 1 && (
                <span className="mx-2 text-gray-700 font-medium">/</span>
              )}
            </div>
          ))}
        </div>
        
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* New Folder Toggle Button */}
          <button 
            onClick={() => setIsCreatingFolder(!isCreatingFolder)}
            className="p-2.5 text-gray-400 hover:text-white bg-gray-950 border border-gray-700 rounded-lg hover:border-gray-500 transition-colors"
            title="New Folder"
          >
            <FolderPlus className="w-4 h-4" />
          </button>

          <div className="relative w-full sm:w-64 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-950 border border-gray-700 text-gray-200 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-full pl-10 p-2.5 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Inline Folder Creation Form */}
      {isCreatingFolder && (
        <div className="p-4 bg-gray-950/50 border-b border-gray-800 animate-in slide-in-from-top-2">
          <form onSubmit={handleCreateFolder} className="flex items-center space-x-3">
            <input 
              type="text" 
              autoFocus
              placeholder="Folder name..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="flex-1 bg-gray-900 border border-gray-700 text-gray-200 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block p-2 transition-colors"
            />
            <button type="submit" className="px-4 py-2 bg-yellow-500 text-gray-900 font-medium text-sm rounded-lg hover:bg-yellow-400 transition-colors">
              Create
            </button>
            <button type="button" onClick={() => setIsCreatingFolder(false)} className="px-4 py-2 bg-gray-800 text-gray-300 font-medium text-sm rounded-lg hover:bg-gray-700 transition-colors">
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="flex-1 overflow-y-auto divide-y divide-gray-800 custom-scrollbar relative">
        {filteredFiles.length === 0 && filteredFolders.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-gray-500">
            <FolderIcon className="h-10 w-10 mb-4 text-gray-600 opacity-50" />
            <p>This directory is empty.</p>
          </div>
        ) : (
          <div className="min-w-full overflow-hidden flex flex-col">
            
            {/* Render Folders First */}
            {filteredFolders.map((folder) => (
              <div 
                key={folder.id} 
                // UPDATED: Now uses navigateToFolder instead of setCurrentFolder
                onDoubleClick={() => navigateToFolder(folder)}
                
                // Drag and Drop Handlers
                onDragOver={(e) => { 
                  e.preventDefault(); 
                  setDragOverFolderId(folder.id); 
                }}
                onDragLeave={() => setDragOverFolderId(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverFolderId(null);
                  const fileId = e.dataTransfer.getData('text/plain');
                  if (fileId) moveFile(fileId, folder.id);
                }}
                
                // Dynamic styling when a file is hovering over it
                className={`p-4 flex items-center justify-between transition-all cursor-pointer group select-none border-2 rounded-xl mb-1 ${
                  dragOverFolderId === folder.id 
                    ? 'bg-yellow-500/10 border-yellow-500 border-dashed' 
                    : 'border-transparent hover:bg-gray-800/40'
                }`}
              >
                <div className="flex items-center space-x-4 pointer-events-none">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-yellow-500/10 border border-yellow-500/20">
                    <FolderIcon className="w-6 h-6 text-yellow-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-200 group-hover:text-yellow-400 transition-colors">
                      {folder.name}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">Double-click to open</p>
                  </div>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation(); // Prevents double-click from firing when deleting
                    if(window.confirm(`Delete "${folder.name}" and all its contents?`)) {
                      deleteFolder(folder.id);
                    }
                  }}
                  className="p-2 text-gray-500 opacity-0 group-hover:opacity-100 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-all"
                  title="Delete Folder"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {/* Render Files Second */}
            {filteredFiles.map((file) => (
              <FileRow
                key={file.id}
                file={file}
                isTrash={false}
                onPreview={() => handlePreview(file)}
              />
            ))}
            
          </div>
        )}
      </div>

      <FilePreviewModal
        file={previewFile}
        url={previewUrl}
        onClose={() => {
          setPreviewFile(null);
          setPreviewUrl(null);
        }}
      />
    </div>
  );
}