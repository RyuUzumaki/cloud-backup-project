import { useState, useEffect } from 'react';
import { Search, FolderPlus, Folder as FolderIcon, Trash2, LayoutGrid, List } from 'lucide-react';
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
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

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
    return <div className="text-gray-500 dark:text-gray-400 flex items-center justify-center h-full min-h-[400px]">Loading vault contents...</div>;
  }

  return (
    <div className="w-full bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm dark:shadow-soft flex flex-col h-full min-h-[500px] transition-colors duration-300">
      
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50 dark:bg-gray-800/30 flex-shrink-0 transition-colors duration-300">
        
        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 overflow-x-auto custom-scrollbar py-1 w-full sm:w-auto">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id || 'root'} className="flex items-center">
              <button
                onClick={() => navigateToFolder(crumb.id === null ? null : crumb)}
                className={`text-lg font-medium transition-colors whitespace-nowrap ${
                  index === breadcrumbs.length - 1 
                    ? 'text-yellow-600 dark:text-yellow-500 cursor-default' 
                    : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
                disabled={index === breadcrumbs.length - 1}
              >
                {crumb.name}
              </button>
              
              {/* Show separator if not the last item */}
              {index < breadcrumbs.length - 1 && (
                <span className="mx-2 text-gray-300 dark:text-gray-700 font-medium transition-colors duration-300">/</span>
              )}
            </div>
          ))}
        </div>
        
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-lg p-1 hidden sm:flex transition-colors duration-300">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-gray-800 text-yellow-600 dark:text-yellow-500 shadow-sm' : 'text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-gray-800 text-yellow-600 dark:text-yellow-500 shadow-sm' : 'text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300'}`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {/* New Folder Toggle Button */}
          <button 
            onClick={() => setIsCreatingFolder(!isCreatingFolder)}
            className="p-2.5 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 transition-colors"
            title="New Folder"
          >
            <FolderPlus className="w-4 h-4" />
          </button>

          <div className="relative w-full sm:w-64 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-200 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-full pl-10 p-2.5 transition-colors duration-300"
            />
          </div>
        </div>
      </div>

      {/* Inline Folder Creation Form */}
      {isCreatingFolder && (
        <div className="p-4 bg-gray-50 dark:bg-gray-950/50 border-b border-gray-200 dark:border-gray-800 animate-in slide-in-from-top-2 transition-colors duration-300">
          <form onSubmit={handleCreateFolder} className="flex items-center space-x-3">
            <input 
              type="text" 
              autoFocus
              placeholder="Folder name..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="flex-1 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-200 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block p-2 transition-colors"
            />
            <button type="submit" className="px-4 py-2 bg-yellow-500 text-gray-900 font-medium text-sm rounded-lg hover:bg-yellow-400 transition-colors">
              Create
            </button>
            <button type="button" onClick={() => setIsCreatingFolder(false)} className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium text-sm rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors">
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800 custom-scrollbar relative transition-colors duration-300">
        {filteredFiles.length === 0 && filteredFolders.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-gray-400 dark:text-gray-500">
            <FolderIcon className="h-10 w-10 mb-4 text-gray-300 dark:text-gray-600 opacity-50" />
            <p>This directory is empty.</p>
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4 min-w-full" 
              : "min-w-full overflow-hidden flex flex-col"
          }>
            
            {/* Render Folders First */}
            {filteredFolders.map((folder) => (
              <div 
                key={folder.id} 
                onDoubleClick={() => navigateToFolder(folder)}
                onDragOver={(e) => { e.preventDefault(); setDragOverFolderId(folder.id); }}
                onDragLeave={() => setDragOverFolderId(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverFolderId(null);
                  const fileId = e.dataTransfer.getData('text/plain');
                  if (fileId) moveFile(fileId, folder.id);
                }}
                className={`transition-all cursor-pointer group select-none relative ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex flex-col items-center justify-center h-48 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-xl hover:-translate-y-1'
                    : 'p-4 flex items-center justify-between border-2 border-transparent rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/40 mb-1'
                } ${dragOverFolderId === folder.id ? 'bg-yellow-50 dark:bg-yellow-500/10 border-yellow-500 border-dashed' : ''}`}
              >
                {viewMode === 'grid' ? (
                  // Grid View Folder Design
                  <>
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 bg-yellow-100 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20 mb-4 pointer-events-none transition-colors duration-300">
                      <FolderIcon className="w-8 h-8 text-yellow-600 dark:text-yellow-500" />
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-gray-200 group-hover:text-yellow-600 dark:group-hover:text-yellow-400 transition-colors text-center w-full truncate px-2">
                      {folder.name}
                    </h4>
                  </>
                ) : (
                  // List View Folder Design
                  <div className="flex items-center space-x-4 pointer-events-none">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-yellow-100 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20 transition-colors duration-300">
                      <FolderIcon className="w-6 h-6 text-yellow-600 dark:text-yellow-500" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-gray-200 group-hover:text-yellow-600 dark:group-hover:text-yellow-400 transition-colors">
                        {folder.name}
                      </h4>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 transition-colors duration-300">Double-click to open</p>
                    </div>
                  </div>
                )}

                {/* Folder Delete Button */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if(window.confirm(`Delete "${folder.name}" and all its contents?`)) {
                      deleteFolder(folder.id);
                    }
                  }}
                  className={`p-2 text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-gray-800 rounded-lg transition-all ${
                    viewMode === 'grid' ? 'absolute top-2 right-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-sm dark:shadow-lg border border-gray-200 dark:border-gray-700' : ''
                  }`}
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
                viewMode={viewMode}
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