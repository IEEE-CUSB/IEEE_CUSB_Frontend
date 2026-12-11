import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/shared/store/hooks';
import { useCurrentUser } from '@/shared/queries/auth';
import { getPostAuthRedirect } from '@/shared/utils/postAuthRedirect';

/**
 * PublicRoute Component
 * Redirects authenticated users to the page they came from (if one was saved)
 * or the home page,
 * preventing them from accessing public-only routes like Login/Register.
 * Shows nothing while auth state is being determined.
 */
export const PublicRoute = () => {
  const { isAuthenticated } = useAppSelector(state => state.auth);
  const { isLoading } = useCurrentUser();

  // While loading, don't redirect — wait for auth check
  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to={getPostAuthRedirect() ?? '/'} replace />;
  }

  return <Outlet />;
};
