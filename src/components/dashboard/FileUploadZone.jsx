import { useState, useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { useStorage } from '../../contexts/StorageContext';

export default function FileUploadZone() {
  const { uploadFile, loading } = useStorage();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Prevent browser from opening the file in a new tab
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    setError('');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      try {
        await uploadFile(files[0]); // Currently handling one file at a time
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // Fallback for clicking the zone
  const handleFileInput = async (e) => {
    setError('');
    const files = e.target.files;
    if (files.length > 0) {
      try {
        await uploadFile(files[0]);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div className="mb-8">
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragging 
            ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-500/10 shadow-sm dark:shadow-glow' 
            : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-transparent hover:border-yellow-400 dark:hover:border-yellow-500/50 hover:bg-gray-50 dark:hover:bg-gray-800/50'
        }`}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileInput}
          className="hidden" 
        />
        <UploadCloud className={`mx-auto h-12 w-12 mb-4 transition-colors duration-300 ${isDragging ? 'text-yellow-500 dark:text-yellow-400' : 'text-gray-400 dark:text-gray-500'}`} />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-200 mb-1 transition-colors duration-300">
          {loading ? 'Uploading to cloud...' : 'Click or drag file to this area to upload'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">Secure AES-256 encrypted storage. Max file size: 50MB.</p>
      </div>
      {error && <p className="text-red-600 dark:text-red-500 mt-2 text-sm text-center transition-colors duration-300">{error}</p>}
    </div>
  );
}