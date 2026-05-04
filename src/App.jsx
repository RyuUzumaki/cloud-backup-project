import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Contexts & Protections
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { StorageProvider } from './contexts/StorageContext';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Trash from './pages/Trash';

function App() {
  return (
    <AuthProvider>
      <StorageProvider>
        <Router>
          <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-yellow-500/30">
            <Routes>
              {/* Public Route */}
              <Route path="/login" element={<Login />} />
              {/* Protected Routes (Require active session) */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    {/* We will build this page next */}
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/trash" element={
                <ProtectedRoute>
                  <Trash />
                </ProtectedRoute>
              } />
              {/* Catch-all redirect for any unknown URLs */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Router>
      </StorageProvider>
    </AuthProvider>
  );
}

export default App;