import { Navigate, Outlet } from 'react-router-dom';
import { useStaffSession, type StaffRole } from '../api/hooks';

interface ProtectedRouteProps {
  allowedRoles: StaffRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { data: user, isLoading } = useStaffSession();

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-fg-secondary">
        Loading session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/staff/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/org'} replace />;
  }

  return <Outlet />;
}
