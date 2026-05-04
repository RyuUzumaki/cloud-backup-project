import { useStorage } from '../../contexts/StorageContext';
import { Database, AlertCircle } from 'lucide-react';

export default function QuotaWidget() {
  const { files } = useStorage();

  // 1. Calculate total storage used in MB
  // We sum up the sizes of ALL files (even those in trash, because Supabase still bills for them)
  const totalKb = files.reduce((acc, file) => acc + (file.file_size_kb || 0), 0);
  const usedMb = (totalKb / 1024).toFixed(2);
  
  // 2. Define the Free Tier Limit (1GB = 1024MB)
  const MAX_MB = 1024; 
  const percentage = Math.min((usedMb / MAX_MB) * 100, 100);

  // 3. Dynamic Styling Logic
  let progressColor = 'bg-yellow-500';
  let textColor = 'text-yellow-500';
  let alertMessage = null;

  if (percentage >= 90) {
    progressColor = 'bg-red-500';
    textColor = 'text-red-500';
    alertMessage = "Critical: Storage almost full. Delete files soon.";
  } else if (percentage >= 75) {
    progressColor = 'bg-orange-500';
    textColor = 'text-orange-500';
    alertMessage = "Warning: Approaching storage limit.";
  }

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gray-950 border border-gray-800`}>
            <Database className={`w-5 h-5 ${textColor}`} />
          </div>
          <h3 className="text-lg font-medium text-gray-200">Storage Quota</h3>
        </div>
        <span className={`text-sm font-bold ${textColor}`}>
          {percentage.toFixed(1)}%
        </span>
      </div>

      {/* Progress Bar Track */}
      <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden border border-gray-800 mb-3">
        {/* Animated Progress Fill */}
        <div 
          className={`h-full ${progressColor} transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-sm">
        <span className="text-gray-400">
          <strong className="text-gray-200">{usedMb} MB</strong> used
        </span>
        <span className="text-gray-500">1 GB limit</span>
      </div>

      {/* Conditional Alert Message */}
      {alertMessage && (
        <div className={`mt-4 p-3 rounded-lg flex items-start space-x-2 text-sm ${
          percentage >= 90 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
        }`}>
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>{alertMessage}</p>
        </div>
      )}
    </div>
  );
}