import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';

describe('FormPage', () => {
  it('validates, saves, sends gift notification, supports Auto Save, and resets', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/form']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Form - Angular Ngrx Material Starter');
    });

    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('Username is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(screen.getByText('E-mail is required')).toBeInTheDocument();
    expect(screen.getByText('Birthday is required')).toBeInTheDocument();
    expect(screen.getByText('Description is required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Username'), 'react_migrator');
    await user.type(screen.getByLabelText('Password'), 'example-pass-123');
    await user.type(screen.getByLabelText('E-mail'), 'migrator@example.com');
    await user.type(screen.getByLabelText('Birthday'), '6/20/1992');
    await user.type(
      screen.getByLabelText('Description'),
      'Testing reactive form parity across Angular and React.'
    );
    await user.click(screen.getByLabelText(/Request a gift/i));

    await user.click(screen.getByRole('button', { name: 'Save' }));
    const saved = JSON.parse(
      window.localStorage.getItem('ANMS-EXAMPLES.FORM') ?? '{}'
    );
    expect(saved.form).toMatchObject({
      autosave: false,
      username: 'react_migrator',
      email: 'migrator@example.com',
      requestGift: true
    });

    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('Gift sent! : Clap')).toBeInTheDocument();

    await user.click(screen.getByLabelText(/Auto Save/i));
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

    const usernameInput = screen.getByLabelText('Username');
    await user.clear(usernameInput);
    await user.type(usernameInput, 'autosaved_user');

    const autosaved = JSON.parse(
      window.localStorage.getItem('ANMS-EXAMPLES.FORM') ?? '{}'
    );
    expect(autosaved.form).toMatchObject({
      autosave: true,
      username: 'autosaved_user'
    });

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(usernameInput).toHaveValue('');
  });

  it('hydrates persisted ANMS-EXAMPLES.FORM values on mount', () => {
    window.localStorage.setItem(
      'ANMS-EXAMPLES.FORM',
      JSON.stringify({
        form: {
          autosave: false,
          username: 'migration_tester',
          password: 'example-pass-123',
          email: 'tester@example.com',
          description:
            'Golden fixture description with more than ten characters.',
          requestGift: true,
          birthday: '1995-05-15T00:00:00.000Z',
          rating: 0
        }
      })
    );

    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/form']
    });

    render(<App store={store} router={router} />);

    expect(screen.getByLabelText('Username')).toHaveValue('migration_tester');
    expect(screen.getByLabelText('E-mail')).toHaveValue('tester@example.com');
    expect(screen.getByLabelText('Description')).toHaveValue(
      'Golden fixture description with more than ten characters.'
    );
    expect(screen.getByLabelText(/Request a gift/i)).toBeChecked();
  });
});
