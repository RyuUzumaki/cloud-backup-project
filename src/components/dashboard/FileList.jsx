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
    return <div className="text-muted-foreground flex items-center justify-center h-full min-h-100">Loading vault contents...</div>;
  }

  return (
    <div className="w-full bg-card rounded-xl border border-border overflow-hidden shadow-sm flex flex-col h-full min-h-[500px]">
      
      <div className="p-4 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/30 flex-shrink-0">
        
        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 overflow-x-auto custom-scrollbar py-1 w-full sm:w-auto">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id || 'root'} className="flex items-center">
              <button
                onClick={() => navigateToFolder(crumb.id === null ? null : crumb)}
                className={`text-lg font-medium transition-colors whitespace-nowrap ${
                  index === breadcrumbs.length - 1 
                    ? 'text-primary cursor-default' 
                    : 'text-muted-foreground hover:text-card-foreground'
                }`}
                disabled={index === breadcrumbs.length - 1}
              >
                {crumb.name}
              </button>
              
              {/* Show separator if not the last item */}
              {index < breadcrumbs.length - 1 && (
                <span className="mx-2 text-border font-medium">/</span>
              )}
            </div>
          ))}
        </div>
        
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* View Mode Toggle */}
          <div className="flex bg-muted border border-border rounded-lg p-1 hidden sm:flex">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-card-foreground'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-card-foreground'}`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {/* New Folder Toggle Button */}
          <button 
            onClick={() => setIsCreatingFolder(!isCreatingFolder)}
            className="p-2.5 text-muted-foreground hover:text-card-foreground bg-muted border border-border rounded-lg hover:border-muted-foreground/50 transition-colors"
            title="New Folder"
          >
            <FolderPlus className="w-4 h-4" />
          </button>

          <div className="relative w-full sm:w-64 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-muted border border-border text-card-foreground text-sm rounded-lg focus:ring-primary focus:border-primary block w-full pl-10 p-2.5 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Inline Folder Creation Form */}
      {isCreatingFolder && (
        <div className="p-4 bg-muted/50 border-b border-border animate-in slide-in-from-top-2">
          <form onSubmit={handleCreateFolder} className="flex items-center space-x-3">
            <input 
              type="text" 
              autoFocus
              placeholder="Folder name..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="flex-1 bg-card border border-border text-card-foreground text-sm rounded-lg focus:ring-primary focus:border-primary block p-2 transition-colors"
            />
            <button type="submit" className="px-4 py-2 bg-primary text-gray-900 font-medium text-sm rounded-lg hover:bg-primary-hover transition-colors">
              Create
            </button>
            <button type="button" onClick={() => setIsCreatingFolder(false)} className="px-4 py-2 bg-muted text-card-foreground font-medium text-sm rounded-lg hover:bg-border transition-colors">
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="flex-1 overflow-y-auto divide-y divide-border custom-scrollbar relative">
        {filteredFiles.length === 0 && filteredFolders.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
            <FolderIcon className="h-10 w-10 mb-4 opacity-50" />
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
                    ? 'bg-card border border-border rounded-xl p-4 flex flex-col items-center justify-center h-48 hover:bg-muted/60 hover:border-muted-foreground/30 hover:shadow-xl hover:-translate-y-1'
                    : 'p-4 flex items-center justify-between border-2 border-transparent rounded-xl hover:bg-muted/40 mb-1'
                } ${dragOverFolderId === folder.id ? 'bg-primary/10 border-primary border-dashed' : ''}`}
              >
                {viewMode === 'grid' ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 bg-primary/10 border border-primary/20 mb-4 pointer-events-none">
                      <FolderIcon className="w-8 h-8 text-primary" />
                    </div>
                    <h4 className="text-sm font-medium text-card-foreground group-hover:text-primary transition-colors text-center w-full truncate px-2">
                      {folder.name}
                    </h4>
                  </>
                ) : (
                  <div className="flex items-center space-x-4 pointer-events-none">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-primary/10 border border-primary/20">
                      <FolderIcon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-card-foreground group-hover:text-primary transition-colors">
                        {folder.name}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">Double-click to open</p>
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
                  className={`p-2 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-muted rounded-lg transition-all ${
                    viewMode === 'grid' ? 'absolute top-2 right-2 bg-card/90 backdrop-blur-md shadow-sm border border-border' : ''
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