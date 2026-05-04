import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useStorage } from '../../contexts/StorageContext';
import FileRow from './FileRow';

export default function FileList() {
  const { files, fetchFiles, loading } = useStorage();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchFiles(false);
  }, [fetchFiles]);

  // Instantly filter files based on the search input
  const filteredFiles = files.filter(file => 
    file.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && files.length === 0) {
    return <div className="text-gray-400 text-center py-4">Loading active backups...</div>;
  }

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-soft">
      <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-800/30">
        <h3 className="text-lg font-medium text-gray-200">Active Files</h3>
        
        {/* Search Bar UI */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search files..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-gray-950 border border-gray-700 text-gray-200 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-64 pl-10 p-2 transition-colors"
          />
        </div>
      </div>

      <div className="divide-y divide-gray-800 max-h-[400px] overflow-y-auto custom-scrollbar">
        {filteredFiles.length === 0 ? (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <Search className="h-8 w-8 mb-3 text-gray-600 opacity-50" />
            <p>{searchTerm ? 'No files match your search.' : 'No files uploaded yet.'}</p>
          </div>
        ) : (
          filteredFiles.map((file) => (
            <FileRow key={file.id} file={file} isTrash={false} />
          ))
        )}
      </div>
    </div>
  );
}