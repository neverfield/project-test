import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAppSelector } from '../store/hooks';
import { selectIsAuthenticated } from './authSlice';

export interface AuthGuardProps {
  children?: ReactNode;
  redirectTo?: string;
}

export function AuthGuard({ children, redirectTo = '/about' }: AuthGuardProps) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate to={redirectTo} replace state={{ from: location.pathname }} />
    );
  }

  return children ? <>{children}</> : <Outlet />;
}
