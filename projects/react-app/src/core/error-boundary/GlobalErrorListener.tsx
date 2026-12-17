import { useEffect } from 'react';

import { env } from '../config/env';
import { notifyError } from '../notifications/notificationsSlice';
import { useAppDispatch } from '../store/hooks';
import { formatErrorNotificationMessage } from './errorFormat';

export function GlobalErrorListener() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const notifyGlobalError = (error: unknown) => {
      const message = formatErrorNotificationMessage(env.production);
      console.error(error);
      dispatch(notifyError(message));
    };

    const handleWindowError = (event: ErrorEvent) => {
      notifyGlobalError(event.error ?? event.message);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      notifyGlobalError(event.reason);
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener(
        'unhandledrejection',
        handleUnhandledRejection
      );
    };
  }, [dispatch]);

  return null;
}
