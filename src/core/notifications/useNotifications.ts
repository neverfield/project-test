import { useMemo } from 'react';
import { useAppDispatch } from '../store/hooks';
import {
  notifyDefault,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarning
} from './notificationsSlice';

export function useNotifications() {
  const dispatch = useAppDispatch();

  return useMemo(
    () => ({
      default: (message: string) => dispatch(notifyDefault(message)),
      info: (message: string) => dispatch(notifyInfo(message)),
      success: (message: string) => dispatch(notifySuccess(message)),
      warn: (message: string) => dispatch(notifyWarning(message)),
      error: (message: string) => dispatch(notifyError(message))
    }),
    [dispatch]
  );
}
