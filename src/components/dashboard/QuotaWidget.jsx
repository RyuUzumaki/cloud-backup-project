import { useStorage } from '../../contexts/StorageContext';
import { Database, AlertCircle } from 'lucide-react';

export default function QuotaWidget() {
  const { globalStorageKb } = useStorage();

  const usedMb = (globalStorageKb / 1024).toFixed(2);
  const MAX_MB = 1024; 
  const percentage = Math.min((usedMb / MAX_MB) * 100, 100);

  // Dynamic Styling Logic using semantic variables where possible
  let progressColor = 'bg-primary';
  let textColor = 'text-primary';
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
    <div className="bg-card rounded-xl border border-border p-6 shadow-sm transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-muted border border-border">
            <Database className={`w-5 h-5 ${textColor}`} />
          </div>
          <h3 className="text-lg font-medium text-card-foreground">Storage Quota</h3>
        </div>
        <span className={`text-sm font-bold ${textColor}`}>
          {percentage.toFixed(1)}%
        </span>
      </div>

      {/* Progress Bar Track */}
      <div className="w-full h-3 bg-muted rounded-full overflow-hidden border border-border mb-3">
        <div 
          className={`h-full ${progressColor} transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground">
          <strong className="text-card-foreground">{usedMb} MB</strong> used
        </span>
        <span className="text-muted-foreground opacity-80">1 GB limit</span>
      </div>

      {/* Conditional Alert Message */}
      {alertMessage && (
        <div className={`mt-4 p-3 rounded-lg flex items-start space-x-2 text-sm ${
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