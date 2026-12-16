import { render, screen, within } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import { createTestI18n } from '../../test/testI18n';
import { FEATURES } from './featureListData';
import FeatureListPage from './FeatureListPage';

describe('FeatureListPage', () => {
  function renderFeatureList(language = 'en') {
    const i18n = createTestI18n(language);
    return render(
      <I18nextProvider i18n={i18n}>
        <FeatureListPage />
      </I18nextProvider>
    );
  }

  it('renders the Features heading and all React stack feature cards', () => {
    renderFeatureList();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Features' })
    ).toBeInTheDocument();

    for (const feature of FEATURES) {
      const card = screen.getByTestId(`feature-card-${feature.id}`);
      expect(card).toBeInTheDocument();
      if (feature.version) {
        expect(
          within(card).getByTestId(`feature-version-${feature.id}`)
        ).toHaveTextContent(feature.version);
      }
      const docsLink = within(card).getByRole('link', { name: 'Docs' });
      expect(docsLink).toHaveAttribute('href', feature.documentation);
      expect(docsLink).toHaveAttribute('target', '_blank');
      expect(docsLink).toHaveAttribute('rel', 'noopener noreferrer');

      if (feature.github) {
        const title = feature.name ?? '';
        const githubLink = within(card).getByRole('link', {
          name: `${title} GitHub`
        });
        expect(githubLink).toHaveAttribute('href', feature.github);
      }

      if (feature.guide) {
        const guideLink = within(card).getByRole('link', { name: 'Guide' });
        expect(guideLink).toHaveAttribute('href', feature.guide);
      }
    }
  });

  it('showcases React stack libraries instead of Angular legacy items (D-03)', () => {
    renderFeatureList();

    expect(screen.getByRole('heading', { name: 'React' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Material UI' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Vite' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Redux Toolkit' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'React Router' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Vitest' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Playwright' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', { name: 'Angular' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'NgRx' })
    ).not.toBeInTheDocument();
  });

  it('translates feature titles and action labels for other locales', () => {
    renderFeatureList('de');

    expect(screen.getByRole('heading', { name: 'Themen' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Doku' }).length).toBe(
      FEATURES.length
    );
  });
});
