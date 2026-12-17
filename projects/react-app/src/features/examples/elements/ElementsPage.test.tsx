import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { App } from '../../../App';
import { createAppStore } from '../../../core/store/store';
import { appRoutes } from '../../../shell/routes';
import {
  MWC_BUTTON_URL,
  resetLazyElementLoaderForTests
} from './lazyElementLoader';

describe('ElementsPage', () => {
  afterEach(() => {
    resetLazyElementLoaderForTests();
    document
      .querySelectorAll(`script[src="${MWC_BUTTON_URL}"]`)
      .forEach((el) => el.remove());
  });

  it('shows loading, renders <mwc-button> after script load, and increments counter on click', async () => {
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/elements']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Elements - Angular Ngrx Material Starter');
    });

    expect(
      screen.getByRole('heading', { level: 1, name: /Angular Elements/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.getByText('Counter: 0')).toBeInTheDocument();

    const script = document.querySelector<HTMLScriptElement>(
      `script[src="${MWC_BUTTON_URL}"]`
    );
    expect(script).not.toBeNull();

    fireEvent.load(script as HTMLScriptElement);

    await waitFor(() => {
      expect(document.querySelector('mwc-button')).not.toBeNull();
    });

    const mwcButton = document.querySelector('mwc-button') as HTMLElement;
    fireEvent.click(mwcButton);
    expect(screen.getByText('Counter: 1')).toBeInTheDocument();
    fireEvent.click(mwcButton);
    expect(screen.getByText('Counter: 2')).toBeInTheDocument();
  });

  it('renders error fallback when <mwc-button> script fails to load', async () => {
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/examples/elements']
    });

    render(<App store={store} router={router} />);

    const script = document.querySelector<HTMLScriptElement>(
      `script[src="${MWC_BUTTON_URL}"]`
    );
    expect(script).not.toBeNull();

    fireEvent.error(script as HTMLScriptElement);

    await waitFor(() => {
      expect(
        screen.getByText('Loading of element failed...')
      ).toBeInTheDocument();
    });
  });
});
