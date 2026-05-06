import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Show a premium loading state while verifying the session with Supabase
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-300">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 text-yellow-600 dark:text-yellow-500 animate-spin transition-colors duration-300" />
          <p className="text-gray-500 dark:text-gray-400 font-medium animate-pulse transition-colors duration-300">
            Verifying secure session...
          </p>
        </div>
      </div>
    );
  }

  // If there is no authenticated user, kick them back to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If they are logged in, render the protected component (e.g., the Dashboard)
  return children;
};

export default ProtectedRoute;