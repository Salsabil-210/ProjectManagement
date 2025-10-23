import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Auth from './screens/auth';
import ForgotPassword from './screens/ForgotPassword';
import Home from './screens/Home';
import ProjectDetails from './screens/ProjectDetails';
import AdminDashboard from './screens/AdminDashboard';
import './App.css';

const LoadingScreen = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '18px',
    color: '#666'
  }}>
    Loading...
  </div>
);

function App() {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    isAdmin: false,
    user: null
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setAuthState({
          isAuthenticated: true,
          isAdmin: Boolean(parsedUser?.is_admin),
          user: parsedUser
        });
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('user');
      }
    }

    setIsLoading(false);
  }, []);

  const handleLoginSuccess = ({ user, isAdmin }) => {
    setAuthState({
      isAuthenticated: true,
      isAdmin: Boolean(isAdmin),
      user: user || null
    });
  };

  const handleLogout = () => {
    setAuthState({
      isAuthenticated: false,
      isAdmin: false,
      user: null
    });
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const ProtectedRoute = ({ children, requireAdmin = false }) => {
    if (isLoading) {
      return <LoadingScreen />;
    }

    if (!authState.isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (requireAdmin && !authState.isAdmin) {
      return <Navigate to="/home" replace />;
    }

    return children;
  };

  const PublicRoute = ({ children }) => {
    if (isLoading) {
      return <LoadingScreen />;
    }

    if (!authState.isAuthenticated) {
      return children;
    }

    return <Navigate to={authState.isAdmin ? '/admin' : '/home'} replace />;
  };

  const LandingRoute = () => {
    if (isLoading) {
      return <LoadingScreen />;
    }

    if (!authState.isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    return <Navigate to={authState.isAdmin ? '/admin' : '/home'} replace />;
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingRoute />} />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Auth onLoginSuccess={handleLoginSuccess} />
            </PublicRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/getprojectTasks/:projectId"
          element={
            <ProtectedRoute requireAdmin>
              <ProjectDetails />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;