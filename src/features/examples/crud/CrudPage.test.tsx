import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeDirectionProvider } from '../../../core/i18n/ThemeDirectionProvider';
import { NotificationSnackbar } from '../../../core/notifications/NotificationSnackbar';
import { createAppStore } from '../../../core/store/store';
import { createTestI18n } from '../../../test/testI18n';
import { examplesInitialState } from '../examplesReducer';
import { booksInitialState, type BooksState } from './booksSlice';
import CrudPage from './CrudPage';

describe('CrudPage', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  function renderCrud(
    initialRoute = '/examples/crud',
    booksState: BooksState = booksInitialState
  ) {
    const store = createAppStore({
      preloadedState: {
        examples: {
          ...examplesInitialState,
          books: booksState
        }
      }
    });
    const i18n = createTestI18n('en');

    const result = render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <MemoryRouter initialEntries={[initialRoute]}>
              <Routes>
                <Route path="/examples/crud" element={<CrudPage />} />
                <Route path="/examples/crud/:id" element={<CrudPage />} />
              </Routes>
            </MemoryRouter>
            <NotificationSnackbar />
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    return { store, ...result };
  }

  it('renders seeded book list and empty selection hint initially', () => {
    renderCrud();

    expect(screen.getAllByTestId('crud-book-card')).toHaveLength(1);
    expect(screen.getByTestId('crud-no-selection')).toBeInTheDocument();
  });

  it('selects a book from the list, displays its details, and allows deselecting', async () => {
    const user = userEvent.setup();
    renderCrud();

    await user.click(screen.getByTestId('crud-book-card'));
    expect(screen.getByTestId('crud-selected-book')).toHaveTextContent(
      'Reactive Programming with Angular and ngrx'
    );
    expect(screen.getByTestId('crud-selected-book')).toHaveTextContent(
      'Oren Farhi'
    );

    await user.click(screen.getByTestId('crud-deselect-button'));
    expect(screen.getByTestId('crud-no-selection')).toBeInTheDocument();
  });

  it('validates required title and author fields before saving a new book', async () => {
    const user = userEvent.setup();
    renderCrud();

    await user.click(screen.getByTestId('crud-add-button'));
    await user.click(screen.getByTestId('crud-save-button'));

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Author is required')).toBeInTheDocument();
    expect(screen.getAllByTestId('crud-book-card')).toHaveLength(1);
  });

  it('adds a new book, persists ANMS-EXAMPLES.BOOKS, and shows a snackbar notification', async () => {
    const user = userEvent.setup();
    renderCrud();

    await user.click(screen.getByTestId('crud-add-button'));
    await user.type(screen.getByTestId('crud-title-input'), 'Clean React');
    await user.type(screen.getByTestId('crud-author-input'), 'Ada Lovelace');
    await user.type(
      screen.getByTestId('crud-description-input'),
      'Pragmatic architecture patterns for React 19 apps'
    );
    await user.click(screen.getByTestId('crud-save-button'));

    expect(screen.getAllByTestId('crud-book-card')).toHaveLength(2);
    expect(screen.getByTestId('crud-selected-book')).toHaveTextContent(
      'Clean React'
    );
    expect(screen.getByTestId('notification-snackbar')).toHaveTextContent(
      'Clean React'
    );

    const persisted = window.localStorage.getItem('ANMS-EXAMPLES.BOOKS');
    expect(persisted).toContain('Clean React');
    expect(persisted).toContain('Ada Lovelace');
  });

  it('edits and deletes an existing book', async () => {
    const user = userEvent.setup();
    renderCrud('/examples/crud/123');

    await user.click(screen.getByTestId('crud-edit-button'));
    const titleInput = screen.getByTestId('crud-title-input');
    await user.clear(titleInput);
    await user.type(titleInput, 'Edited Book Title');
    await user.click(screen.getByTestId('crud-save-button'));

    expect(screen.getByTestId('crud-selected-book')).toHaveTextContent(
      'Edited Book Title'
    );

    await user.click(screen.getByTestId('crud-delete-button'));
    expect(screen.queryAllByTestId('crud-book-card')).toHaveLength(0);
    expect(screen.getByTestId('crud-empty-state')).toBeInTheDocument();
    expect(window.localStorage.getItem('ANMS-EXAMPLES.BOOKS')).toBe(
      JSON.stringify({ ids: [], entities: {} })
    );
  });

  it('cancels editing without mutating the book list', async () => {
    const user = userEvent.setup();
    renderCrud('/examples/crud/123');

    await user.click(screen.getByTestId('crud-edit-button'));
    const titleInput = screen.getByTestId('crud-title-input');
    await user.clear(titleInput);
    await user.type(titleInput, 'Unsaved Title');
    await user.click(screen.getByTestId('crud-cancel-button'));

    expect(screen.getByTestId('crud-selected-book')).toHaveTextContent(
      'Reactive Programming with Angular and ngrx'
    );
  });
});
