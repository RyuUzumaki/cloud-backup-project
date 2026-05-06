import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Contexts & Protections
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { StorageProvider } from './contexts/StorageContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Trash from './pages/Trash';

function App() {
  return (
    <AuthProvider>
      <StorageProvider>
        <ThemeProvider>
          <Toaster 
            position="bottom-right"
            toastOptions={{
              className: 'bg-card text-card-foreground border border-border',
              success: {
                iconTheme: {
                  primary: 'var(--primary)',
                  secondary: 'transparent',
                },
              },
            }}
          />
          <Router>
            <div className="min-h-screen font-sans selection:bg-primary/30">
              <Routes>
                {/* Public Route */}
                <Route path="/login" element={<Login />} />
                
                {/* Protected Routes (Require active session) */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route 
                  path="/trash" 
                  element={
                    <ProtectedRoute>
                      <Trash />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Catch-all redirect for any unknown URLs */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </Router>
        </ThemeProvider>
      </StorageProvider>
    </AuthProvider>
  );
}

export default App;