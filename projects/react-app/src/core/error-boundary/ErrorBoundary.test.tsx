import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';

import { ErrorBoundary } from './ErrorBoundary';
import { GlobalErrorListener } from './GlobalErrorListener';
import { formatErrorNotificationMessage } from './errorFormat';
import { selectCurrentNotification } from '../notifications/notificationsSlice';
import { createAppStore } from '../store/store';

function ThrowingComponent(): never {
  throw new Error('Boom');
}

describe('ErrorBoundary and GlobalErrorListener', () => {
  it('formats error messages for production and development', () => {
    expect(formatErrorNotificationMessage(true)).toBe('An error occurred.');
    expect(formatErrorNotificationMessage(false)).toBe(
      'An error occurred. See console for details.'
    );
  });

  it('catches render errors, notifies handler, and displays fallback alert', () => {
    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const onError = vi.fn();

    render(
      <ErrorBoundary onError={onError} isProduction={false}>
        <ThrowingComponent />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'An error occurred. See console for details.'
    );
    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      'An error occurred. See console for details.'
    );

    consoleSpy.mockRestore();
  });

  it('dispatches error notification on global window error', () => {
    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const store = createAppStore();

    render(
      <Provider store={store}>
        <GlobalErrorListener />
      </Provider>
    );

    window.dispatchEvent(
      new ErrorEvent('error', { error: new Error('Unhandled') })
    );

    const notification = selectCurrentNotification(store.getState());
    expect(notification?.severity).toBe('error');
    expect(notification?.duration).toBe(3000);

    consoleSpy.mockRestore();
  });
});
