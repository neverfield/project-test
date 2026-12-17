import type { ReactNode } from 'react';
import { Navigate } from 'react-router';

import { selectIsAuthenticated } from './authSlice';
import { useAppSelector } from '../store/hooks';

export interface AuthGuardProps {
  children: ReactNode;
  redirectTo?: string;
}

export function AuthGuard({ children, redirectTo = '/about' }: AuthGuardProps) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}
