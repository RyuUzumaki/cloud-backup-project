import { useRef, useState } from 'react';
import { useStorage } from '../../contexts/StorageContext';
import { UploadCloud, Loader2, CheckCircle2 } from 'lucide-react';

const FileUploadZone = () => {
  const fileInputRef = useRef(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const { uploadFile, loading, error } = useStorage();

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      await uploadFile(file);
      
      // Briefly show a success state
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
      
      // Reset the input so the same file can be uploaded again if needed
      event.target.value = null;
    } catch (err) {
      console.error("Upload failed:", err);
    }
  };

  const handleClick = () => {
    if (!loading) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex flex-col space-y-2">
      <div 
        onClick={handleClick}
        className={`relative overflow-hidden bg-gray-800 border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center h-64 transition-all cursor-pointer group shadow-soft
          ${loading ? 'border-gray-700 opacity-70 cursor-not-allowed' : 'border-gray-700 hover:border-yellow-500 hover:bg-gray-800/80'}
          ${isSuccess ? 'border-green-500/50 bg-green-500/5' : ''}
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />

        {/* Dynamic Icon State */}
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all duration-300
          ${loading ? 'bg-gray-900 shadow-glow' : 'bg-gray-900 border border-gray-700 group-hover:border-yellow-500/50 group-hover:shadow-glow'}
          ${isSuccess ? 'bg-green-900/30 border-green-500/50' : ''}
        `}>
          {loading ? (
            <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
          ) : isSuccess ? (
            <CheckCircle2 className="w-8 h-8 text-green-400" />
          ) : (
            <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-yellow-500 transition-colors" />
          )}
        </div>

        {/* Text Content */}
        <div className="text-center space-y-1 relative z-10">
          <p className="text-base font-semibold text-white">
            {loading ? 'Uploading to secure vault...' : isSuccess ? 'Upload Complete!' : 'Click to upload files'}
          </p>
          <p className="text-sm text-gray-500">
            {loading ? 'Please wait' : 'Secure, encrypted cloud storage'}
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="absolute bottom-4 text-xs text-red-400 bg-red-400/10 px-3 py-1 rounded-full border border-red-400/20">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUploadZone;