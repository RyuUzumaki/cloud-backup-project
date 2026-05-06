import { 
  File, 
  FileText, 
  Image as ImageIcon, 
  Film, 
  Archive, 
  Code,
  Trash2, 
  Download,
  RefreshCcw,
  Eye,
  Link as LinkIcon, 
  Check
} from 'lucide-react';
import { useStorage } from '../../contexts/StorageContext';
import { useState } from 'react';

// Helper function to determine icon and color based on file extension
const getFileConfig = (fileName) => {
  const extension = fileName.split('.').pop().toLowerCase();
  
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension)) {
    return { icon: ImageIcon, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
  }
  if (['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(extension)) {
    return { icon: FileText, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' };
  }
  if (['ppt', 'pptx', 'xls', 'xlsx', 'csv'].includes(extension)) {
    return { icon: FileText, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
  }
  if (['mp4', 'mov', 'avi', 'mkv', 'mp3', 'wav'].includes(extension)) {
    return { icon: Film, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' };
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) {
    return { icon: Archive, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' };
  }
  if (['js', 'jsx', 'html', 'css', 'json', 'py', 'sql', 'cpp'].includes(extension)) {
    return { icon: Code, color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/20' };
  }
  
  // Default fallback
  return { icon: File, color: 'text-gray-400', bg: 'bg-gray-800', border: 'border-gray-700' };
};

export default function FileRow({ file, isTrash = false, onPreview, viewMode = 'list' }) {
  const { moveToTrash, restoreFile, downloadFile, deletePermanently, generateShareLink } = useStorage();
  
  // New state for the copy feedback
  const [copied, setcopied] = useState(false);

  // The Drag Handler
  const handleDragStart = (e) => {
    // Attach the file ID to the drag event so the folder knows what was dropped
    e.dataTransfer.setData('text/plain', file.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  // The Share Handler
  const handleShare = async () => {
    const url = await generateShareLink(file.storage_path);
    if (url) {
      // Write to the user's system clipboard
      await navigator.clipboard.writeText(url);
      setcopied(true);
      // Reset the icon back to normal after 2 seconds
      setTimeout(() => setcopied(false), 2000);
    }
  };

  // Get the dynamic configuration for this specific file
  const { icon: IconComponent, color, bg, border } = getFileConfig(file.file_name);

  // Format the date nicely
  const formattedDate = new Date(file.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // If we are in Grid Mode, render a square card
  if (viewMode === 'grid') {
    return (
      <div 
        draggable={!isTrash}
        onDragStart={handleDragStart}
        className={`relative group bg-gray-950 border border-gray-800 rounded-xl p-4 flex flex-col items-center justify-center transition-all h-48 ${
          !isTrash ? 'cursor-grab active:cursor-grabbing hover:bg-gray-800/60 hover:border-gray-700 hover:shadow-xl hover:-translate-y-1' : 'hover:bg-gray-800/40'
        }`}
      >
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 border ${bg} ${border} mb-4`}>
          <IconComponent className={`w-8 h-8 ${color}`} />
        </div>
        
        <h4 className="text-sm font-medium text-gray-200 truncate w-full px-2 text-center" title={file.file_name}>
          {file.file_name}
        </h4>
        <p className="text-xs text-gray-500 mt-1">{(file.file_size_kb / 1024).toFixed(2)} MB</p>

        {/* Floating Action Menu on Hover (Top Right) */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex flex-col space-y-1 bg-gray-900/90 backdrop-blur-md rounded-lg border border-gray-700 shadow-lg p-1 transition-opacity z-10">
          {!isTrash ? (
            <>
              <button onClick={onPreview} className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded-md transition-colors"><Eye className="w-4 h-4" /></button>
              <button onClick={handleShare} className={`p-1.5 rounded-md transition-colors ${copied ? 'text-green-400 bg-green-500/10' : 'text-gray-400 hover:text-purple-400 hover:bg-gray-800'}`}>{copied ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}</button>
              <button onClick={() => downloadFile(file.storage_path, file.file_name)} className="p-1.5 text-gray-400 hover:text-yellow-400 hover:bg-gray-800 rounded-md transition-colors"><Download className="w-4 h-4" /></button>
              <button onClick={() => moveToTrash(file.id)} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-md transition-colors"><Trash2 className="w-4 h-4" /></button>
            </>
          ) : (
            <>
              <button onClick={() => restoreFile(file.id)} className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-gray-800 rounded-md transition-colors"><RefreshCcw className="w-4 h-4" /></button>
              <button onClick={() => deletePermanently(file.id, file.storage_path)} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-md transition-colors"><Trash2 className="w-4 h-4" /></button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      draggable={!isTrash}
      onDragStart={handleDragStart}
      className={`p-4 flex items-center justify-between transition-colors group ${
        !isTrash ? 'cursor-grab active:cursor-grabbing hover:bg-gray-800/40' : 'hover:bg-gray-800/40'
      }`}
    >
      
      
      <div className="flex items-center space-x-4 overflow-hidden">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border ${bg} ${border}`}>
          <IconComponent className={`w-6 h-6 ${color}`} />
        </div>
        
        <div className="overflow-hidden">
          <h4 className="text-sm font-medium text-gray-200 truncate pr-4">
            {file.file_name}
          </h4>
          <div className="flex items-center text-xs text-gray-500 mt-1 space-x-2">
            <span>{(file.file_size_kb / 1024).toFixed(2)} MB</span>
            <span>•</span>
            <span>Uploaded {formattedDate}</span>
          </div>
        </div>
      </div>

      
      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isTrash ? (
          <>
            <button
              onClick={onPreview}
              className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded-lg transition-colors"
              title="Preview"
            >
              <Eye className="w-4 h-4"/>
            </button>

            <button
              onClick={handleShare}
              className={`p-2 rounded-lg transition-colors ${
                copied 
                  ? 'text-green-400 bg-green-500/10' 
                  : 'text-gray-400 hover:text-purple-400 hover:bg-gray-800'
              }`}
              title={copied ? "Copied to clipboard!" : "Copy Share Link"}
            >
              {copied ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
            </button>

            <button 
              onClick={() => downloadFile(file.storage_path, file.file_name)}
              className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-gray-800 rounded-lg transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4"/>
            </button>

            <button 
              onClick={() => moveToTrash(file.id)}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
              title="Move to Trash"
            >
              <Trash2 className="w-4 h-4"/>
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={() => restoreFile(file.id)}
              className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-800 rounded-lg transition-colors"
              title="Restore"
            >
              <RefreshCcw className="w-4 h-4"/>
            </button>

            <button 
              onClick={() => deletePermanently(file.id, file.storage_path)}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
              title="Delete Permanently"
            >
              <Trash2 className="w-4 h-4"/>
            </button>
          </>
        )}
      </div>
    </div>
  );
}