
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from './SessionProvider';

export default function RequireSession() {
  const { authenticated } = useSession();
  const location = useLocation();

  if (!authenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  return <Outlet />;
}
