import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../App';
import { createAppStore } from '../../core/store/store';
import { appRoutes } from '../../shell/routes';

describe('AboutPage', () => {
  it('renders title, sections, blog links, get-started commands, release butler, and contributors', async () => {
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/about']
    });

    render(<App store={store} router={router} />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Angular NgRx Material Starter/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Get started' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Get notified about new releases'
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Contributors' })
    ).toBeInTheDocument();

    expect(screen.getByText('cd new-project')).toBeInTheDocument();
    expect(
      screen.getByAltText('Release Butler tweet example')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Material Theming' })
    ).toHaveAttribute('target', '_blank');
    expect(
      screen.getByRole('link', { name: /Tomas Trajan/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(document.title).toBe('About - Angular Ngrx Material Starter');
    });
  });

  it('routes action links to Feature List, Examples Todos, and Settings', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/about']
    });

    render(<App store={store} router={router} />);

    await user.click(screen.getByRole('link', { name: 'Features' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/feature-list');
      expect(document.title).toBe('Features - Angular Ngrx Material Starter');
    });

    await user.click(screen.getByRole('button', { name: 'About' }));
    await user.click(screen.getByRole('link', { name: 'Examples' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/examples/todos');
      expect(document.title).toBe('Todos - Angular Ngrx Material Starter');
    });

    await user.click(screen.getByRole('button', { name: 'About' }));
    await user.click(screen.getByRole('link', { name: 'Change Theme' }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/settings');
      expect(document.title).toBe('Settings - Angular Ngrx Material Starter');
    });
  });
});
