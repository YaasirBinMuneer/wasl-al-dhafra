import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { AccountStatusPage } from '@/features/auth/AccountStatusPage';
import type { Role } from '@/services/contracts/types';
import { roleHome } from './navigation';

/**
 * UX-level route guard only. The backend must enforce real authorization;
 * hiding a page here is not security.
 */
export function RequireRole({ role }: { role: Role }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <div className="flex-1" aria-busy="true" />;
  if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={roleHome[user.role]} replace />;
  if (user.status !== 'active') return <AccountStatusPage />;
  return <Outlet />;
}
