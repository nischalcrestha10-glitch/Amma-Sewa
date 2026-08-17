import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RoleRoute({ role }) {
  const { user, dashboardPath } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={dashboardPath()} replace state={{ message: 'Unauthorized' }} />;
  }
  return <Outlet />;
}
