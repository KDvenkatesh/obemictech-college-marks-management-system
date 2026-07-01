import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';

// Import Admin pages
import AdminDashboard from './pages/AdminDashboard';
import Departments from './pages/Departments';
import Subjects from './pages/Subjects';
import Faculty from './pages/Faculty';
import Assignments from './pages/Assignments';
import UploadMonitoring from './pages/UploadMonitoring';
import Reports from './pages/Reports';

// Import Faculty pages
import FacultyDashboard from './pages/FacultyDashboard';
import UploadHistory from './pages/UploadHistory';
import GeneratedReports from './pages/GeneratedReports';

// Import Counselor pages
import CounselorDashboard from './pages/CounselorDashboard';

// Import Management pages
import ManagementDashboard from './pages/ManagementDashboard';

// Import Error pages
import { NotFound, Forbidden } from './pages/ErrorPages';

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
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              {/* Public Login Route */}
              <Route path="/login" element={<Login />} />

              {/* Secure Dashboard Scaffolding */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                {/* Root Redirect Route */}
                <Route path="/" element={<RoleHomeRedirect />} />

                {/* Dashboards based on roles */}
                <Route 
                  path="/faculty" 
                  element={
                    <ProtectedRoute allowedRoles={['FACULTY']}>
                      <FacultyDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/upload-history" 
                  element={
                    <ProtectedRoute allowedRoles={['FACULTY']}>
                      <UploadHistory />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my-reports" 
                  element={
                    <ProtectedRoute allowedRoles={['FACULTY']}>
                      <GeneratedReports />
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

                {/* Shared Administrative CRUD Panels */}
                <Route 
                  path="/departments" 
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'COUNSELOR']}>
                      <Departments />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/subjects" 
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'COUNSELOR']}>
                      <Subjects />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/faculty-list" 
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'COUNSELOR']}>
                      <Faculty />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/assignments" 
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'COUNSELOR']}>
                      <Assignments />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/monitoring" 
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'COUNSELOR', 'MANAGEMENT']}>
                      <UploadMonitoring />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/reports" 
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'COUNSELOR', 'MANAGEMENT']}>
                      <Reports />
                    </ProtectedRoute>
                  } 
                />

                {/* 403 Forbidden Page */}
                <Route path="/forbidden" element={<Forbidden />} />
              </Route>

              {/* Fallback Catch-all Route for 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
