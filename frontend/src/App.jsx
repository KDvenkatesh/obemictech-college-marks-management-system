import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import { 
  AdminDashboard, 
  CounselorDashboard, 
  ManagementDashboard, 
  FacultyDashboardPlaceholder 
} from './pages/RoleDashboards';

// Redirect user dynamically from root "/" to their role's home dashboard
const RoleHomeRedirect = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-100">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.role;
  if (role === 'FACULTY') return <Navigate to="/faculty" replace />;
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'COUNSELOR') return <Navigate to="/counselor" replace />;
  if (role === 'MANAGEMENT') return <Navigate to="/management" replace />;

  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Dashboard Routes */}
            <Route path="/" element={<RoleHomeRedirect />} />
            
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route 
                path="/faculty" 
                element={
                  <ProtectedRoute allowedRoles={['FACULTY']}>
                    <FacultyDashboardPlaceholder />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/counselor" 
                element={
                  <ProtectedRoute allowedRoles={['COUNSELOR']}>
                    <CounselorDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/management" 
                element={
                  <ProtectedRoute allowedRoles={['MANAGEMENT']}>
                    <ManagementDashboard />
                  </ProtectedRoute>
                } 
              />
            </Route>

            {/* Fallback Catch-All Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
