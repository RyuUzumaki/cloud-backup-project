import { X, Download, FileQuestion } from 'lucide-react';
import { useStorage } from '../../contexts/StorageContext';

export default function FilePreviewModal({ file, url, onClose }) {
  const { downloadFile } = useStorage();
  
  if (!file || !url) return null;

  // Determine file type
  const extension = file.file_name.split('.').pop().toLowerCase();
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension);
  const isPdf = extension === 'pdf';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 dark:bg-black/80 backdrop-blur-md p-4 sm:p-8 animate-in fade-in duration-200 transition-colors">
      
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-5xl flex flex-col shadow-2xl overflow-hidden transition-colors duration-300" style={{ maxHeight: '90vh' }}>
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
          <h3 className="text-gray-900 dark:text-gray-200 font-medium truncate pr-4 transition-colors duration-300">{file.file_name}</h3>
          
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => downloadFile(file.storage_path, file.file_name)}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Download File"
            >
              <Download className="w-5 h-5" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-gray-100 dark:bg-gray-950/50 min-h-[50vh] transition-colors duration-300">
          {isImage ? (
            <img 
              src={url} 
              alt={file.file_name} 
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-lg"
            />
          ) : isPdf ? (
            <iframe 
              src={`${url}#toolbar=0`} 
              className="w-full h-[75vh] rounded-lg bg-gray-200 dark:bg-gray-800 transition-colors duration-300" 
              title="PDF Preview" 
            />
          ) : (
            <div className="text-center text-gray-500 py-12 flex flex-col items-center">
              <FileQuestion className="w-16 h-16 mb-4 text-gray-400 dark:text-gray-700 transition-colors duration-300" />
              <p className="mb-6 text-lg text-gray-600 dark:text-gray-400 transition-colors duration-300">Preview not available for <strong className="text-gray-900 dark:text-gray-200">.{extension}</strong> files.</p>
              <button 
                onClick={() => downloadFile(file.storage_path, file.file_name)}
                className="px-6 py-3 bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 border border-yellow-200 dark:border-yellow-500/20 font-medium rounded-xl hover:bg-yellow-500 hover:text-white dark:hover:text-gray-900 transition-all shadow-sm dark:shadow-glow"
              >
                Download to View
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}