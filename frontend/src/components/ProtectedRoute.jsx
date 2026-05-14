import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-spin">♻️</div>
    </div>
  );

  if (!user) {
    // Redirect to the appropriate login page based on the route
    const isAdminRoute = location.pathname.startsWith("/admin");
    const isCollectorRoute = location.pathname.startsWith("/collector");
    const target = isAdminRoute ? "/login/admin" : isCollectorRoute ? "/login/collector" : "/login";
    return <Navigate to={target} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "ADMIN") return <Navigate to="/admin" replace />;
    if (user.role === "COLLECTOR") return <Navigate to="/collector/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
