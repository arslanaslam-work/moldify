// Sends already-logged-in users away from login/register pages.
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { Spinner } from '../components/ui';

export default function GuestRoute() {
  const { isAuthenticated, hasStore, loading } = useAuth();

  if (loading) return <Spinner fullScreen />;
  if (isAuthenticated) return <Navigate to={hasStore ? '/dashboard' : '/onboarding'} replace />;
  return <Outlet />;
}
