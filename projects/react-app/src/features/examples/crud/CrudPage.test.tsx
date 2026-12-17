import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';

describe('CrudPage', () => {
  it('supports selecting, adding, validating, editing, deselecting, and deleting books with URL and storage sync', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/crud']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('CRUD - Angular Ngrx Material Starter');
    });

    expect(
      screen.getByRole('heading', { level: 1, name: /CRUD books/i })
    ).toBeInTheDocument();

    await user.click(
      screen.getByText('Reactive Programming with Angular and ngrx')
    );
    expect(router.state.location.pathname).toBe('/examples/crud/123');
    expect(
      screen.getByText(/Learn to Harness the Power of Reactive Programming/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Deselect book' }));
    expect(router.state.location.pathname).toBe('/examples/crud');

    await user.click(screen.getByRole('button', { name: 'Add a new book' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Author is required')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Title'), 'Clean Architecture');
    await user.type(screen.getByLabelText('Author'), 'Robert C. Martin');
    await user.type(
      screen.getByLabelText('Description'),
      'Software structure guide.'
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const addedId = store
      .getState()
      .examples.books.ids.find((id) => id !== '123');
    expect(addedId).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/examples/crud/${addedId}`);
    expect(screen.getByText('Software structure guide.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit book' }));
    const titleInput = screen.getByLabelText('Title');
    await user.clear(titleInput);
    await user.type(titleInput, 'Clean Architecture 2nd Ed');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      screen.getAllByText('Clean Architecture 2nd Ed').length
    ).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: 'Delete book' }));
    expect(router.state.location.pathname).toBe('/examples/crud');
    expect(
      screen.queryByText('Clean Architecture 2nd Ed')
    ).not.toBeInTheDocument();
  });
});
