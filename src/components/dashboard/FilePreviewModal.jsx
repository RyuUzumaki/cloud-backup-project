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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4 sm:p-8 animate-in fade-in duration-200">
      
      <div className="bg-card border border-border rounded-2xl w-full max-w-5xl flex flex-col shadow-2xl overflow-hidden" style={{ maxHeight: '90vh' }}>
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-muted">
          <h3 className="text-card-foreground font-medium truncate pr-4">{file.file_name}</h3>
          
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => downloadFile(file.storage_path, file.file_name)}
              className="p-2 text-muted-foreground hover:text-primary hover:bg-background rounded-lg transition-colors"
              title="Download File"
            >
              <Download className="w-5 h-5" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-muted-foreground hover:text-red-500 hover:bg-background rounded-lg transition-colors"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-muted/30 min-h-[50vh]">
          {isImage ? (
            <img 
              src={url} 
              alt={file.file_name} 
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-lg"
            />
          ) : isPdf ? (
            <iframe 
              src={`${url}#toolbar=0`} 
              className="w-full h-[75vh] rounded-lg bg-muted" 
              title="PDF Preview" 
            />
          ) : (
            <div className="text-center text-muted-foreground py-12 flex flex-col items-center">
              <FileQuestion className="w-16 h-16 mb-4 opacity-40" />
              <p className="mb-6 text-lg">Preview not available for <strong className="text-card-foreground">.{extension}</strong> files.</p>
              <button 
                onClick={() => downloadFile(file.storage_path, file.file_name)}
                className="px-6 py-3 bg-primary/10 text-primary border border-primary/20 font-medium rounded-xl hover:bg-primary hover:text-gray-900 transition-all shadow-sm"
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