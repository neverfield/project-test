import { render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../App';
import { createAppStore } from '../../core/store/store';
import { appRoutes } from '../../shell/routes';
import { features } from './featureListData';

describe('FeatureListPage', () => {
  it('renders all 13 feature cards with versions, descriptions, and documentation links', async () => {
    const store = createAppStore();
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/feature-list']
    });

    render(<App store={store} router={router} />);

    await waitFor(() => {
      expect(document.title).toBe('Features - Angular Ngrx Material Starter');
    });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Features' })
    ).toBeInTheDocument();

    const main = screen.getByRole('main');
    const expectedFeatureTitles = [
      'Angular',
      'Angular Material',
      'Angular Cli',
      'NgRx',
      'RxJS',
      'Bootstrap',
      'Typescript',
      'I18n',
      'Font Awesome 5',
      'Cypress',
      'Themes',
      'Lazy loading',
      'Eslint'
    ];

    expect(features).toHaveLength(13);
    for (const title of expectedFeatureTitles) {
      expect(
        within(main).getByRole('heading', { level: 2, name: title })
      ).toBeInTheDocument();
    }

    const docsLinks = within(main).getAllByRole('link', { name: /Docs/i });
    expect(docsLinks).toHaveLength(13);
    for (const link of docsLinks) {
      expect(link).toHaveAttribute('target', '_blank');
    }

    const guideLinks = within(main).getAllByRole('link', { name: /Guide/i });
    expect(guideLinks).toHaveLength(4);

    expect(within(main).getAllByText('~12.2.6')).toHaveLength(3);
    expect(within(main).getByText('~12.0.0')).toBeInTheDocument();
  });
});
