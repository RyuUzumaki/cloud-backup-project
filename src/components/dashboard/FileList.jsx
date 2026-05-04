import { useEffect } from 'react';
import { useStorage } from '../../contexts/StorageContext';
import FileRow from './FileRow';
import { Loader2, FileX, HardDrive } from 'lucide-react';

const FileList = () => {
  const { files, loading, fetchFiles } = useStorage();

  // Fetch the active files when this component loads
  useEffect(() => {
    fetchFiles(false); // false means "do not fetch trash, only active files"
  }, [fetchFiles]);

  // Loading State (Initial load)
  if (loading && files.length === 0) {
    return (
      <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-yellow-500 animate-spin" />
        <p className="text-gray-400 font-medium animate-pulse">Decrypting secure vault...</p>
      </div>
    );
  }

  // Empty State (No files uploaded yet)
  if (files.length === 0) {
    return (
      <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center space-y-4 relative z-10">
        <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center border border-gray-700 shadow-soft">
          <FileX className="w-10 h-10 text-gray-600" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-white">Your vault is empty</h3>
          <p className="text-sm text-gray-500 mt-1">Upload a file to see it appear here.</p>
        </div>
      </div>
    );
  }

  // Populated List State
  return (
    <div className="w-full flex flex-col h-full relative z-10">
      {/* List Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-700/50">
        <div className="flex items-center space-x-2">
          <HardDrive className="w-5 h-5 text-yellow-500" />
          <h2 className="text-lg font-bold text-white">Active Files</h2>
        </div>
        <span className="text-xs font-medium bg-gray-900 px-3 py-1 rounded-full text-gray-400 border border-gray-700">
          {files.length} {files.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {/* The List (Scrollable if it gets too long) */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
        {files.map((file) => (
          <FileRow key={file.id} file={file} />
        ))}
      </div>
    </div>
  );
};

export default FileList;