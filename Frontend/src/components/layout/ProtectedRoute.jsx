import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute({ redirectIfAuthenticated = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (redirectIfAuthenticated) {
    return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
