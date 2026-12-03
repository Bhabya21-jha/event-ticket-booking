import { Navigate } from "react-router-dom";

// roles: optional list such as ["organizer"]
function ProtectedRoute({ roles, children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(role)) {
    return <Navigate to="/events" replace />;
  }
  return children;
}

export default ProtectedRoute;