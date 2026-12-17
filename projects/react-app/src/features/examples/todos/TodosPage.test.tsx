import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';

describe('TodosPage', () => {
  it('displays seeded todos, enforces minimum length, clears on Escape, adds, toggles with undo, filters, and removes done', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/todos']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Todos - Angular Ngrx Material Starter');
    });

    expect(screen.getByText('Open Todo list example')).toBeInTheDocument();
    expect(screen.getByText('Check the other examples')).toBeInTheDocument();
    expect(screen.getByText('Displaying 3 todos')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('I am going to...');
    const addButton = screen.getByRole('button', { name: 'Add new todo' });
    expect(addButton).toBeDisabled();

    await user.type(input, 'add');
    expect(addButton).toBeDisabled();

    await user.keyboard('{Escape}');
    expect(input).toHaveValue('');

    await user.type(input, 'Ship React Todos{Enter}');
    expect(input).toHaveValue('');
    expect(screen.getByText('Ship React Todos')).toBeInTheDocument();
    expect(screen.getByText('Ship React Todos added')).toBeInTheDocument();
    expect(screen.getByText('Displaying 4 todos')).toBeInTheDocument();

    await user.click(screen.getByText('Ship React Todos'));
    expect(store.getState().examples.todos.items[0].done).toBe(true);
    expect(
      screen.getByText('Toggled Ship React Todos to Done')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store.getState().examples.todos.items[0].done).toBe(false);
    expect(
      screen.getByText('Toggled Ship React Todos to Active')
    ).toBeInTheDocument();

    await user.click(screen.getByText('Ship React Todos'));
    expect(store.getState().examples.todos.items[0].done).toBe(true);

    const filterButton = screen.getByRole('button', { name: 'Filter todos' });
    await user.click(filterButton);
    await user.click(screen.getByRole('menuitem', { name: 'Done' }));
    expect(screen.getByText('Displaying 2 todos')).toBeInTheDocument();
    expect(screen.getByText('Filtered to Done')).toBeInTheDocument();

    await user.click(filterButton);
    await user.click(screen.getByRole('menuitem', { name: 'Active' }));
    expect(screen.getByText('Displaying 2 todos')).toBeInTheDocument();

    await user.click(filterButton);
    await user.click(screen.getByRole('menuitem', { name: 'All' }));
    expect(screen.getByText('Displaying 4 todos')).toBeInTheDocument();

    const removeDoneButton = screen.getByRole('button', {
      name: 'Remove done todos'
    });
    expect(removeDoneButton).toBeEnabled();
    await user.click(removeDoneButton);
    expect(screen.getByText('Removed done todos')).toBeInTheDocument();
    expect(screen.getByText('Displaying 2 todos')).toBeInTheDocument();
    expect(removeDoneButton).toBeDisabled();
  });

  it('shows singular and zero count labels correctly', () => {
    const storeZero = createAppStore({
      examples: { todos: { items: [], filter: 'ALL' } }
    });
    const routerZero = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/todos']
    });
    const { unmount } = render(<App store={storeZero} router={routerZero} />);
    expect(screen.getByText('Displaying none todos')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove done todos' })
    ).toBeDisabled();
    unmount();

    const storeOne = createAppStore({
      examples: {
        todos: {
          items: [{ id: '1', name: 'Only item', done: false }],
          filter: 'ALL'
        }
      }
    });
    const routerOne = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/todos']
    });
    render(<App store={storeOne} router={routerOne} />);
    expect(screen.getByText('Displaying one todo')).toBeInTheDocument();
  });
});
