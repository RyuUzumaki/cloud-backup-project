import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useStorage } from '../../contexts/StorageContext';
import FileRow from './FileRow';
import FilePreviewModal from './FilePreviewModal';

export default function FileList() {
  const { files, fetchFiles, loading, getFileUrl } = useStorage();
  const [searchTerm, setSearchTerm] = useState('');
  const [previewFile, setPreviewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchFiles(false);
  }, [fetchFiles]);

  const filteredFiles = files.filter(file => 
    file.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && files.length === 0) {
    return <div className="text-gray-400 flex items-center justify-center h-full min-h-[400px]">Loading active backups...</div>;
  }

  const handlePreview = async (file) => {
    const url = await getFileUrl(file.storage_path);
    if (url) {
      setPreviewFile(file);
      setPreviewUrl(url);
    }
  };

  return (
    <div className="w-full bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-soft flex flex-col h-full min-h-[500px]">
      
      <div className="p-4 border-b border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-800/30 flex-shrink-0">
        <h3 className="text-lg font-medium text-gray-200 whitespace-nowrap">Active Files</h3>
        
        <div className="relative w-full sm:w-72 flex-shrink-0">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search files..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-gray-950 border border-gray-700 text-gray-200 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-full pl-10 p-2.5 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-gray-800 custom-scrollbar relative">
        {filteredFiles.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-gray-500">
            <Search className="h-10 w-10 mb-4 text-gray-600 opacity-50" />
            <p>{searchTerm ? 'No files match your search.' : 'No files uploaded yet.'}</p>
          </div>
        ) : (
          <div className="min-w-full overflow-hidden">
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