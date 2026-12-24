
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Interviews from "./pages/Interviews";
import PlacementDrives from "./pages/PlacementDrives";
import AdminDashboard from "./pages/AdminDashboard";
import AdminApplicants from "./pages/AdminApplicants";

// Public routes
function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user) {
    return user.role === "admin"
      ? <Navigate to="/admin/drives" replace />
      : <Navigate to="/" replace />;
  }

  return children;
}

// Routes requiring login
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return null;

  return user
    ? children
    : <Navigate to="/login" replace />;
}

// Admin-only routes
function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Student routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/drives"
        element={
          <ProtectedRoute>
            <PlacementDrives />
          </ProtectedRoute>
        }
      />

      <Route
        path="/overview"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interviews"
        element={
          <ProtectedRoute>
            <Interviews />
          </ProtectedRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/admin/drives"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/applicants"
        element={
          <AdminRoute>
            <AdminApplicants />
          </AdminRoute>
        }
      />

      {/* NEW: Admin Interviews */}
      <Route
        path="/admin/interviews"
        element={
          <AdminRoute>
            <Interviews />
          </AdminRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
