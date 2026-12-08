import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// No token -> back to login. Role not in the allowed list -> back to My Parcels.
// Usage: <ProtectedRoute> for any logged-in user, <ProtectedRoute roles={['agent', 'admin']}> to limit by role.
function ProtectedRoute({ children, roles }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }
  if (roles && !roles.includes(role)) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}

export default ProtectedRoute;
