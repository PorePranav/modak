import { Navigate, Outlet, useLocation } from 'react-router-dom';

import ErrorMessage from './ErrorMessage';
import { useUser } from '../features/authentication/useUser';
import PageLayout from '../styles/PageLayout';
import { getStaffHome, isStaff } from '../utils/roles';

const ProtectedRoute = () => {
  const { isPending, user, error, refetch } = useUser();
  const { pathname, search } = useLocation();

  if (error)
    return (
      <PageLayout>
        <ErrorMessage message={error.message} onRetry={refetch} />
      </PageLayout>
    );

  if (!isPending && !user?.name) {
    return (
      <Navigate to="/login" replace state={{ from: `${pathname}${search}` }} />
    );
  }

  if (isStaff(user)) return <Navigate to={getStaffHome(user)} replace />;

  return <Outlet />;
};

export default ProtectedRoute;
