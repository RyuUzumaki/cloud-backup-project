import { useState } from 'react';
import { useStorage } from '../../contexts/StorageContext';
import { 
  FileText, 
  Image as ImageIcon, 
  FileCode, 
  Archive, 
  Download, 
  Trash2, 
  File, 
  Loader2 
} from 'lucide-react';

const FileRow = ({ file }) => {
  const { downloadFile, moveToTrash } = useStorage();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isTrashing, setIsTrashing] = useState(false);

  // Helper to determine the visual icon based on file extension
  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(ext)) return <ImageIcon className="w-5 h-5 text-blue-400" />;
    if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return <FileText className="w-5 h-5 text-emerald-400" />;
    if (['js', 'jsx', 'py', 'html', 'css', 'json'].includes(ext)) return <FileCode className="w-5 h-5 text-yellow-400" />;
    if (['zip', 'tar', 'gz', 'rar'].includes(ext)) return <Archive className="w-5 h-5 text-red-400" />;
    return <File className="w-5 h-5 text-gray-400" />;
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    await downloadFile(file.storage_path, file.file_name);
    setIsDownloading(false);
  };

  const handleTrash = async () => {
    setIsTrashing(true);
    await moveToTrash(file.id);
    // Note: We don't need to set isTrashing to false because the item will be unmounted by the parent list
  };

  // Format Date (e.g., "Oct 24, 2026")
  const formattedDate = new Date(file.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  // Format Size to Megabytes
  const sizeMB = (file.file_size_kb / 1024).toFixed(2);

  return (
    <div className={`group flex items-center justify-between p-3 bg-gray-900/40 hover:bg-gray-800 border border-transparent hover:border-gray-700 rounded-xl transition-all duration-200
      ${isTrashing ? 'opacity-50 scale-95 pointer-events-none' : 'opacity-100'}
    `}>
      
      {/* Left Side: Icon & Info */}
      <div className="flex items-center space-x-4 overflow-hidden">
        <div className="p-2 bg-gray-800 border border-gray-700 rounded-lg group-hover:bg-gray-900 transition-colors shadow-soft">
          {getFileIcon(file.file_name)}
        </div>
        <div className="flex flex-col truncate">
          <span className="text-sm font-semibold text-gray-200 truncate" title={file.file_name}>
            {file.file_name}
          </span>
          <span className="text-xs text-gray-500 font-medium mt-0.5">
            {sizeMB} MB • Uploaded {formattedDate}
          </span>
        </div>
      </div>

      {/* Right Side: Action Buttons (Visible on Hover) */}
      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button 
          onClick={handleDownload} 
          disabled={isDownloading} 
          title="Download Secure Link"
          className="p-2 text-gray-400 hover:text-yellow-500 hover:bg-yellow-500/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500"
        >
          {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        </button>
        
        <button 
          onClick={handleTrash} 
          disabled={isTrashing} 
          title="Move to Trash"
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          {isTrashing ? <Loader2 className="w-4 h-4 animate-spin text-red-500" /> : <Trash2 className="w-4 h-4" />}
        </button>
      </div>
      
    </div>
  );
};

export default FileRow;