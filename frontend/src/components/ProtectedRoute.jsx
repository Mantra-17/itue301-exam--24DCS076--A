import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../api';

// No token -> back to login.
// Role not in the allowed list -> back to that role's own home (a customer goes to /my-parcels).
// Usage: <ProtectedRoute roles={['agent', 'admin']}> ... </ProtectedRoute>
function ProtectedRoute({ children, roles }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }
  if (roles && !roles.includes(role)) {
    return <Navigate to={homeFor(role)} replace />;
  }

  return children;
}

export default ProtectedRoute;
