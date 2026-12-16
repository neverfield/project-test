import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppErrorBoundary } from './AppErrorBoundary';

let shouldThrow = true;

function FlakyComponent() {
  if (shouldThrow) {
    throw new Error('Boom');
  }
  return <div>Recovered view</div>;
}

describe('AppErrorBoundary', () => {
  afterEach(() => {
    shouldThrow = true;
    vi.restoreAllMocks();
  });

  it('catches render errors, calls onError, and recovers on Try again', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    const user = userEvent.setup();

    render(
      <AppErrorBoundary onError={onError} isProduction={false}>
        <FlakyComponent />
      </AppErrorBoundary>
    );

    expect(screen.getByTestId('error-boundary-fallback')).toBeInTheDocument();
    expect(
      screen.getByText('An error occurred. See console for details.')
    ).toBeInTheDocument();
    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      'An error occurred. See console for details.'
    );
    expect(consoleSpy).toHaveBeenCalled();

    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(screen.getByText('Recovered view')).toBeInTheDocument();
  });
});
