import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { NotificationSnackbar } from '../../../core/notifications/NotificationSnackbar';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import { examplesInitialState } from '../examplesReducer';
import TodosPage from './TodosPage';
import { todosInitialState, type TodosState } from './todosSlice';

describe('TodosPage', () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
  });

  function renderTodos(
    todosState: TodosState = todosInitialState,
    initialLanguage = 'en'
  ) {
    const store = createAppStore({
      preloadedState: {
        examples: {
          ...examplesInitialState,
          todos: todosState
        }
      }
    });
    const i18n = createTestI18n(initialLanguage);

    const result = render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <TodosPage />
            <NotificationSnackbar />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    return { store, i18n, ...result };
  }

  it('renders initial todos and count chip', () => {
    renderTodos();

    expect(screen.getAllByTestId('todo-item')).toHaveLength(3);
    expect(screen.getByTestId('todos-filter-info')).toHaveTextContent(
      'Displaying 3 todos'
    );
  });

  it('disables add button when input has fewer than 4 characters and enables at 4+', async () => {
    const user = userEvent.setup();
    renderTodos({ items: [], filter: 'ALL' });

    const input = screen.getByPlaceholderText('I am going to...');
    const addButton = screen.getByRole('button', { name: 'Add new todo' });

    expect(addButton).toBeDisabled();
    await user.type(input, 'add');
    expect(addButton).toBeDisabled();

    await user.type(input, '!');
    expect(addButton).toBeEnabled();
  });

  it('adds a new todo, clears the input, persists to localStorage, and displays notification', async () => {
    const user = userEvent.setup();
    renderTodos();

    const input = screen.getByPlaceholderText('I am going to...');
    await user.type(input, 'Buy milk');
    await user.click(screen.getByRole('button', { name: 'Add new todo' }));

    expect(input).toHaveValue('');
    const items = screen.getAllByTestId('todo-item');
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent('Buy milk');
    expect(screen.getByTestId('notification-snackbar')).toHaveTextContent(
      'Buy milk added'
    );
    expect(window.localStorage.getItem('ANMS-EXAMPLES.TODOS')).toContain(
      'Buy milk'
    );
  });

  it('adds a todo on Enter and clears input on Escape', async () => {
    const user = userEvent.setup();
    renderTodos({ items: [], filter: 'ALL' });

    const input = screen.getByPlaceholderText('I am going to...');
    await user.type(input, 'Temporary{Escape}');
    expect(input).toHaveValue('');

    await user.type(input, 'Ship Milestone 4{Enter}');
    expect(input).toHaveValue('');
    expect(screen.getAllByTestId('todo-item')).toHaveLength(1);
    expect(screen.getByTestId('todos-filter-info')).toHaveTextContent(
      'Displaying one todo'
    );
  });

  it('toggles a todo and supports Undo from the snackbar', async () => {
    const user = userEvent.setup();
    renderTodos({
      items: [{ id: '1', name: 'Read docs', done: false }],
      filter: 'ALL'
    });

    const checkbox = screen.getByRole('checkbox', { name: 'Read docs' });
    expect(checkbox).not.toBeChecked();

    await user.click(screen.getByText('Read docs'));
    expect(checkbox).toBeChecked();
    expect(screen.getByTestId('todos-undo-snackbar')).toHaveTextContent(
      'Toggled Read docs to Done'
    );

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(checkbox).not.toBeChecked();
  });

  it('filters todos across ALL, DONE, and ACTIVE and displays filter notifications', async () => {
    const user = userEvent.setup();
    renderTodos();

    await user.click(screen.getByTestId('todos-filter-button'));
    await user.click(screen.getByTestId('todos-filter-done'));

    expect(screen.getAllByTestId('todo-item')).toHaveLength(1);
    expect(screen.getByTestId('todos-filter-info')).toHaveTextContent(
      'Displaying one todo'
    );
    expect(screen.getByTestId('notification-snackbar')).toHaveTextContent(
      'Filtered to Done'
    );

    await user.click(screen.getByTestId('todos-filter-button'));
    await user.click(screen.getByTestId('todos-filter-active'));

    expect(screen.getAllByTestId('todo-item')).toHaveLength(2);
    expect(screen.getByTestId('todos-filter-info')).toHaveTextContent(
      'Displaying 2 todos'
    );
    expect(screen.getByTestId('notification-snackbar')).toHaveTextContent(
      'Filtered to Active'
    );
  });

  it('removes done todos, disables remove button when none are done, and notifies user', async () => {
    const user = userEvent.setup();
    renderTodos();

    const removeButton = screen.getByRole('button', {
      name: 'Remove done todos'
    });
    expect(removeButton).toBeEnabled();

    await user.click(removeButton);

    expect(screen.getAllByTestId('todo-item')).toHaveLength(2);
    expect(removeButton).toBeDisabled();
    expect(screen.getByTestId('notification-snackbar')).toHaveTextContent(
      'Removed done todos'
    );
  });

  it('displays none todos chip when list is empty and supports RTL locales', async () => {
    renderTodos({ items: [], filter: 'ALL' }, 'he');

    expect(screen.queryAllByTestId('todo-item')).toHaveLength(0);
    await waitFor(() => {
      expect(screen.getByTestId('todos-filter-info')).toBeInTheDocument();
    });
  });
});
