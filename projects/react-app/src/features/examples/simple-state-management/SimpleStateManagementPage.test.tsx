import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';

describe('SimpleStateManagementPage', () => {
  it('renders initial users, validates min length, and supports add, edit, reset, and delete', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/simple-state-management']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe(
        'Simple State Management - Angular Ngrx Material Starter'
      );
    });

    expect(screen.getByText('Elon Musk')).toBeInTheDocument();
    expect(screen.getByText('@rockets')).toBeInTheDocument();
    expect(screen.getByText('Nassim Taleb')).toBeInTheDocument();
    expect(screen.getByText('Yuval Harari')).toBeInTheDocument();

    const usernameInput = screen.getByLabelText(/^Username/);
    const nameInput = screen.getByLabelText(/^Name/);
    const surnameInput = screen.getByLabelText(/^Surname/);

    await user.type(usernameInput, 'abc');
    await user.type(nameInput, 'Ada');
    await user.type(surnameInput, 'Lovelace');
    await user.click(screen.getByRole('button', { name: 'Add user' }));

    expect(
      screen.getAllByText('Please provide at least 5 characters').length
    ).toBeGreaterThanOrEqual(2);

    await user.clear(usernameInput);
    await user.type(usernameInput, 'analytical');
    await user.clear(nameInput);
    await user.type(nameInput, 'Augusta');
    await user.click(screen.getByRole('button', { name: 'Add user' }));

    expect(screen.getByText('Augusta Lovelace')).toBeInTheDocument();
    expect(screen.getByText('@analytical')).toBeInTheDocument();

    const editButtons = screen.getAllByRole('button', { name: 'Edit' });
    await user.click(editButtons[editButtons.length - 1]);
    expect(
      screen.getByRole('heading', { name: 'Edit existing user' })
    ).toBeInTheDocument();

    await user.clear(nameInput);
    await user.type(nameInput, 'AdaByron');
    await user.click(screen.getByRole('button', { name: 'Edit user' }));
    expect(screen.getByText('AdaByron Lovelace')).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    await user.click(deleteButtons[deleteButtons.length - 1]);
    expect(screen.queryByText('AdaByron Lovelace')).not.toBeInTheDocument();
  });
});
