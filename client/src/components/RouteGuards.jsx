import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { FullPageLoader } from './Skeleton.jsx';

// Signed-out visitors go to the sign-in page. The page they asked for is remembered and opened after sign-in.
export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader />;
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <Outlet />;
}

// Signed-in users do not need the sign-in or sign-up pages, so they are sent to the page they asked for, or the dashboard.
export function GuestRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') {
    const target = typeof location.state?.from === 'string' ? location.state.from : '/';
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}
