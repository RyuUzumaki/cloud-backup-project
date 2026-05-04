import { useMemo } from 'react';
import { useStorage } from '../../contexts/StorageContext';
import { Database, CreditCard, AlertTriangle } from 'lucide-react';

const QuotaWidget = () => {
  const { files, loading } = useStorage();

  // Constants for our Cloud Simulator
  const QUOTA_GB = 5; // 5 GB limit
  const COST_PER_GB = 0.021; // Standard AWS S3 / GCP rate

  // Calculate usage dynamically based on the files in the database
  const { totalGB, percentage, estimatedCost } = useMemo(() => {
    if (!files || files.length === 0) return { totalGB: 0, percentage: 0, estimatedCost: 0 };

    // Sum up the file_size_kb column
    const totalKB = files.reduce((acc, file) => acc + (Number(file.file_size_kb) || 0), 0);
    
    // Convert to Gigabytes
    const gb = totalKB / (1024 * 1024);
    
    // Calculate progress and cost
    const perc = Math.min((gb / QUOTA_GB) * 100, 100);
    const cost = gb * COST_PER_GB;

    return {
      totalGB: gb,
      percentage: perc,
      estimatedCost: cost
    };
  }, [files]);

  // UI styling based on how close they are to the limit
  const isNearLimit = percentage > 85;

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-soft flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-gray-300">
          <Database className="w-5 h-5 text-yellow-500" />
          <h3 className="font-semibold text-white">Storage Quota</h3>
        </div>
        {loading ? (
          <span className="text-xs text-gray-500 animate-pulse">Calculating...</span>
        ) : (
          <span className="text-sm font-medium text-gray-400">
            {totalGB.toFixed(4)} GB / {QUOTA_GB} GB
          </span>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="w-full bg-gray-900 rounded-full h-2.5 overflow-hidden border border-gray-700/50">
          <div 
            className={`h-2.5 rounded-full transition-all duration-1000 ease-out shadow-glow
              ${isNearLimit ? 'bg-red-500' : 'bg-yellow-500'}
            `}
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        {/* Warning Message */}
        {isNearLimit && (
          <div className="flex items-center space-x-1 mt-2 text-red-400 text-xs font-medium">
            <AlertTriangle className="w-3 h-3" />
            <span>Approaching storage limit</span>
          </div>
        )}
      </div>

      {/* Cost Estimator */}
      <div className="pt-4 border-t border-gray-700/50 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-sm text-gray-400">
          <CreditCard className="w-4 h-4 text-gray-500" />
          <span>Est. Monthly Cost</span>
        </div>
        <span className="font-mono text-white font-medium bg-gray-900 px-2 py-1 rounded-md border border-gray-700">
          ${estimatedCost.toFixed(4)}
        </span>
      </div>
    </div>
  );
};

export default QuotaWidget;