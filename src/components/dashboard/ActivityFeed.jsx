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

  // Specific action colors remain as-is since they are unique to the action types, 
  // but the rest of the UI now uses semantic variables.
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
      default: return <Clock className="w-3 h-3 text-muted-foreground" />;
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
      <div className="flex items-center space-x-2 mb-4 text-card-foreground">
        <ShieldCheck className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-bold uppercase tracking-wider">Security Logs</h3>
      </div>
      
      <div className="space-y-4">
        {logs.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">No recent activity.</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex items-start space-x-3 text-xs animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="mt-0.5 p-1.5 bg-muted border border-border rounded-md">
                {getIcon(log.action_type)}
              </div>
              <div className="flex-1">
                <p className="text-card-foreground font-medium">
                  {log.action_type} <span className="text-muted-foreground">"{log.file_name}"</span>
                </p>
                <p className="text-muted-foreground mt-0.5">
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