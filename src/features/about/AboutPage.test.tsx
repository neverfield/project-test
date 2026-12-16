import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { createTestI18n } from '../../test/testI18n';
import AboutPage from './AboutPage';

describe('AboutPage', () => {
  function renderAbout(language = 'en') {
    const i18n = createTestI18n(language);
    return render(
      <MemoryRouter initialEntries={['/about']}>
        <I18nextProvider i18n={i18n}>
          <AboutPage />
        </I18nextProvider>
      </MemoryRouter>
    );
  }

  it('renders the React Material Starter main heading and primary navigation actions', () => {
    renderAbout();

    expect(
      screen.getByRole('heading', { level: 1, name: 'React Material Starter' })
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Features' })).toHaveAttribute(
      'href',
      '/feature-list'
    );
    expect(screen.getByRole('link', { name: 'Examples' })).toHaveAttribute(
      'href',
      '/examples'
    );
    expect(screen.getByRole('link', { name: 'Change Theme' })).toHaveAttribute(
      'href',
      '/settings'
    );
  });

  it('renders React-modernized docs & guides links and Getting Started commands', () => {
    renderAbout();

    expect(
      screen.getByRole('link', { name: 'Material Theming' })
    ).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'React 19 Docs' })).toHaveAttribute(
      'href',
      'https://react.dev/reference/react'
    );
    expect(screen.getByRole('link', { name: 'Redux Toolkit' })).toHaveAttribute(
      'href',
      'https://redux-toolkit.js.org/introduction/getting-started'
    );
    expect(screen.getByRole('link', { name: 'Vite Guide' })).toHaveAttribute(
      'href',
      'https://vite.dev/guide/'
    );

    const getStarted = screen.getByTestId('about-get-started');
    expect(getStarted).toHaveTextContent('Get started');
    expect(getStarted).toHaveTextContent('npm install');
    expect(getStarted).toHaveTextContent('npm run dev');
  });

  it('renders Release Butler notification section and Contributors section', () => {
    renderAbout();

    const releaseImg = screen.getByAltText('Release Butler tweet example');
    expect(releaseImg).toHaveAttribute('src', '/assets/release-butler.png');

    const contributors = screen.getByTestId('about-contributors');
    expect(contributors).toHaveTextContent('Contributors');
    expect(contributors).toHaveTextContent(
      'Want to start contributing to open source with React?'
    );
    expect(
      screen.getByRole('link', { name: 'open issues' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Contributor guide' })
    ).toBeInTheDocument();
  });

  it('renders localized headings when language is German', () => {
    renderAbout('de');

    expect(
      screen.getByRole('heading', { level: 1, name: 'React Material Vorlage' })
    ).toBeInTheDocument();
    expect(screen.getByText('Leg los!')).toBeInTheDocument();
  });
});
