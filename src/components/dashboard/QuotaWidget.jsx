import { useStorage } from '../../contexts/StorageContext';
import { Database, AlertCircle } from 'lucide-react';

export default function QuotaWidget() {
  // Extract globalStorageKb instead of files
  const { globalStorageKb } = useStorage();

  // Calculate using the global state
  const usedMb = (globalStorageKb / 1024).toFixed(2);
  
  // 2. Define the Free Tier Limit (1GB = 1024MB)
  const MAX_MB = 1024; 
  const percentage = Math.min((usedMb / MAX_MB) * 100, 100);

  // 3. Dynamic Styling Logic
  let progressColor = 'bg-yellow-500';
  let textColor = 'text-yellow-600 dark:text-yellow-500'; // Adjusted for light mode contrast
  let alertMessage = null;

  if (percentage >= 90) {
    progressColor = 'bg-red-500';
    textColor = 'text-red-600 dark:text-red-500';
    alertMessage = "Critical: Storage almost full. Delete files soon.";
  } else if (percentage >= 75) {
    progressColor = 'bg-orange-500';
    textColor = 'text-orange-600 dark:text-orange-500';
    alertMessage = "Warning: Approaching storage limit.";
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm dark:shadow-soft transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 transition-colors duration-300">
            <Database className={`w-5 h-5 ${textColor} transition-colors duration-300`} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-200 transition-colors duration-300">Storage Quota</h3>
        </div>
        <span className={`text-sm font-bold ${textColor} transition-colors duration-300`}>
          {percentage.toFixed(1)}%
        </span>
      </div>

      {/* Progress Bar Track */}
      <div className="w-full h-3 bg-gray-100 dark:bg-gray-950 rounded-full overflow-hidden border border-gray-200 dark:border-gray-800 mb-3 transition-colors duration-300">
        {/* Animated Progress Fill */}
        <div 
          className={`h-full ${progressColor} transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-sm">
        <span className="text-gray-500 dark:text-gray-400 transition-colors duration-300">
          <strong className="text-gray-900 dark:text-gray-200 transition-colors duration-300">{usedMb} MB</strong> used
        </span>
        <span className="text-gray-400 dark:text-gray-500 transition-colors duration-300">1 GB limit</span>
      </div>

      {/* Conditional Alert Message */}
      {alertMessage && (
        <div className={`mt-4 p-3 rounded-lg flex items-start space-x-2 text-sm transition-colors duration-300 ${
          percentage >= 90 
            ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20' 
            : 'bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-500/20'
        }`}>
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>{alertMessage}</p>
        </div>
      )}
    </div>
  );
}