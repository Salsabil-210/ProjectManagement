import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Auth from './screens/auth';
import ForgotPassword from './screens/ForgotPassword';
import Home from './screens/Home';
import ProjectDetails from './screens/ProjectDetails';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // التحقق من وجود توكن صالح عند بدء التطبيق
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  // مكون للتحقق من المصادقة
  const ProtectedRoute = ({ children }) => {
    if (isLoading) {
      return <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>Loading...</div>;
    }
    
    return isAuthenticated ? children : <Navigate to="/login" replace />;
  };

  // مكون للصفحات التي تتطلب عدم المصادقة (مثل تسجيل الدخول)
  const PublicRoute = ({ children }) => {
    if (isLoading) {
      return <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>Loading...</div>;
    }
    
    return !isAuthenticated ? children : <Navigate to="/home" replace />;
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/login" element={
          <PublicRoute>
            <Auth onLoginSuccess={() => setIsAuthenticated(true)} />
          </PublicRoute>
        } />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/home" element={
          <ProtectedRoute>
            <Home onLogout={() => setIsAuthenticated(false)} />
          </ProtectedRoute>
        } />
        <Route path="/project/:projectId" element={
          <ProtectedRoute>
            <ProjectDetails />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;