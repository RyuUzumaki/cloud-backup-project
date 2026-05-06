import { useEffect } from 'react';
import { useStorage } from '../../contexts/StorageContext';
import { Clock, Upload, Trash, Trash2, Move, ShieldCheck, FolderPlus, RefreshCcw } from 'lucide-react';

export default function ActivityFeed() {
  // Pull the logs and the fetch function from global state
  const { logs, fetchLogs } = useStorage();

  // Fetch the initial logs when this component mounts
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Expanded icon matching for all your actions
  // ADDED: Dark mode prefix to original colors, and slightly darker equivalents for light mode visibility
  const getIcon = (type) => {
    switch(type) {
      case 'UPLOAD': return <Upload className="w-3 h-3 text-green-600 dark:text-green-400" />;
      case 'CREATE': return <FolderPlus className="w-3 h-3 text-yellow-600 dark:text-yellow-400" />;
      case 'MOVE': return <Move className="w-3 h-3 text-blue-600 dark:text-blue-400" />;
      case 'TRASH': return <Trash className="w-3 h-3 text-orange-600 dark:text-orange-400" />;
      case 'RESTORE': return <RefreshCcw className="w-3 h-3 text-teal-600 dark:text-teal-400" />;
      case 'DELETE': 
      case 'PERMANENT_DELETE': 
      case 'EMPTY_TRASH': 
        return <Trash2 className="w-3 h-3 text-red-600 dark:text-red-400" />;
      default: return <Clock className="w-3 h-3 text-gray-500 dark:text-gray-400" />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm dark:shadow-soft transition-colors duration-300">
      <div className="flex items-center space-x-2 mb-4 text-gray-900 dark:text-gray-200 transition-colors duration-300">
        <ShieldCheck className="w-4 h-4 text-yellow-600 dark:text-yellow-500" />
        <h3 className="text-sm font-bold uppercase tracking-wider">Security Logs</h3>
      </div>
      
      <div className="space-y-4">
        {logs.length === 0 ? (
          <p className="text-xs text-gray-500 dark:text-gray-500 text-center py-4">No recent activity.</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex items-start space-x-3 text-xs animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="mt-0.5 p-1.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-md transition-colors duration-300">
                {getIcon(log.action_type)}
              </div>
              <div className="flex-1">
                <p className="text-gray-800 dark:text-gray-300 font-medium transition-colors duration-300">
                  {log.action_type} <span className="text-gray-500 dark:text-gray-500">"{log.file_name}"</span>
                </p>
                <p className="text-gray-500 dark:text-gray-600 mt-0.5 transition-colors duration-300">
                  {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}