import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Import all pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import History from './pages/History';
import Leave from './pages/Leave';
import ManageLeaves from './pages/ManageLeaves';
import Employees from './pages/Employees';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

// Protected Route: Only allows logged-in users to access a page
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, user } = useAuth();
  
  if (!token) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role_id)) {
    return user?.role_id === 1 ? <Navigate to="/agent/dashboard" /> : <Navigate to="/admin/dashboard" />;
  }

  return children;
};

// Automatic Redirect: Decides where to route "/" or "/dashboard" based on user role
const DashboardRedirect = () => {
  const { token, user } = useAuth();

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (user?.role_id === 3 || user?.role_id === 2) {
    return <Navigate to="/admin/dashboard" />;
  }
  
  return <Navigate to="/agent/dashboard" />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Automatic Role Redirections */}
      <Route path="/" element={<DashboardRedirect />} />
      <Route path="/dashboard" element={<DashboardRedirect />} />

      {/* Employee / Agent Routes (role_id = 1) */}
      <Route 
        path="/agent/dashboard" 
        element={<ProtectedRoute allowedRoles={[1]}><Dashboard /></ProtectedRoute>} 
      />
      <Route 
        path="/agent/attendance" 
        element={<ProtectedRoute allowedRoles={[1]}><Attendance /></ProtectedRoute>} 
      />
      <Route 
        path="/agent/history" 
        element={<ProtectedRoute allowedRoles={[1]}><History /></ProtectedRoute>} 
      />
      <Route 
        path="/agent/leave" 
        element={<ProtectedRoute allowedRoles={[1]}><Leave /></ProtectedRoute>} 
      />

      {/* Admin / Manager / HR Routes (role_id = 2, 3) */}
      <Route 
        path="/admin/dashboard" 
        element={<ProtectedRoute allowedRoles={[2, 3]}><Dashboard /></ProtectedRoute>} 
      />
      <Route 
        path="/admin/attendance" 
        element={<ProtectedRoute allowedRoles={[2, 3]}><Attendance /></ProtectedRoute>} 
      />
      <Route 
        path="/admin/history" 
        element={<ProtectedRoute allowedRoles={[2, 3]}><History /></ProtectedRoute>} 
      />
      <Route 
        path="/admin/leave" 
        element={<ProtectedRoute allowedRoles={[2, 3]}><Leave /></ProtectedRoute>} 
      />
      <Route 
        path="/admin/manage-leaves" 
        element={<ProtectedRoute allowedRoles={[2, 3]}><ManageLeaves /></ProtectedRoute>} 
      />
      <Route 
        path="/admin/employees" 
        element={<ProtectedRoute allowedRoles={[3]}><Employees /></ProtectedRoute>} 
      />
      <Route 
        path="/admin/reports" 
        element={<ProtectedRoute allowedRoles={[3]}><Reports /></ProtectedRoute>} 
      />
      <Route 
        path="/admin/settings" 
        element={<ProtectedRoute allowedRoles={[3]}><Settings /></ProtectedRoute>} 
      />

      {/* Default Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
