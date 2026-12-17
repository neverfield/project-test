import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';

describe('ThemingPage', () => {
  it('scopes accent color to parent heading without leaking into child heading', async () => {
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/theming']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Theming - Angular Ngrx Material Starter');
    });

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Theme scoping with nested components'
      })
    ).toBeInTheDocument();

    const parentHeading = screen.getByRole('heading', {
      level: 1,
      name: 'parent works!'
    });
    const childHeading = screen.getByRole('heading', {
      level: 1,
      name: /childs h1/i
    });
    const childSubHeading = screen.getByRole('heading', {
      level: 2,
      name: 'child works!'
    });

    expect(parentHeading).toBeInTheDocument();
    expect(childHeading).toBeInTheDocument();
    expect(childSubHeading).toBeInTheDocument();

    expect(getComputedStyle(parentHeading).color).toBe('rgb(3, 169, 244)');
    expect(
      getComputedStyle(parentHeading.parentElement as HTMLElement)
        .borderTopColor
    ).toBe('rgb(3, 169, 244)');
    expect(getComputedStyle(childHeading).color).not.toBe('rgb(3, 169, 244)');
  });

  it('updates scoped accent color for NATURE-THEME and applies RTL for Hebrew', async () => {
    const store = createAppStore({
      settings: { theme: 'NATURE-THEME', language: 'he' }
    });
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/theming']
    });

    render(<App store={store} router={router} />);

    const parentHeading = await screen.findByRole('heading', {
      level: 1,
      name: 'האב עובד!'
    });
    expect(getComputedStyle(parentHeading).color).toBe('rgb(149, 117, 205)');
    expect(
      getComputedStyle(parentHeading.parentElement as HTMLElement).direction
    ).toBe('rtl');
  });
});
