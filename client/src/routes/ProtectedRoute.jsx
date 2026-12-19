// Blocks logged-out users from private pages.
// requireStore: true  -> also needs a finished store (else go to /onboarding)
// requireStore: false -> only for owners WITHOUT a store (the onboarding page)
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { Spinner } from '../components/ui';

export default function ProtectedRoute({ requireStore }) {
  const { isAuthenticated, hasStore, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner fullScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  if (requireStore === true && !hasStore) return <Navigate to="/onboarding" replace />;
  if (requireStore === false && hasStore) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
