import { Navigate, Outlet } from 'react-router-dom';
import useInactivityLogout from '@/lib/useInactivityLogout';

/**
 * Wraps authenticated routes.
 * - Redirects to /login if no token is found.
 * - Starts the inactivity logout timer.
 */
const ProtectedRoute = () => {
  useInactivityLogout();

  if (!localStorage.getItem('token')) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
