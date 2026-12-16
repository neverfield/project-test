export interface FeatureItem {
  id: string;
  name?: string;
  nameKey?: string;
  version?: string;
  descriptionKey: string;
  github?: string;
  documentation: string;
  guide?: string;
}

export const FEATURES: readonly FeatureItem[] = [
  {
    id: 'react',
    name: 'React',
    version: '19.3.1',
    descriptionKey: 'anms.features.react',
    github: 'https://github.com/facebook/react',
    documentation: 'https://react.dev/'
  },
  {
    id: 'mui',
    name: 'Material UI',
    version: '9.6.0',
    descriptionKey: 'anms.features.mui',
    github: 'https://github.com/mui/material-ui',
    documentation: 'https://mui.com/material-ui/'
  },
  {
    id: 'vite',
    name: 'Vite',
    version: '8.4.4',
    descriptionKey: 'anms.features.vite',
    github: 'https://github.com/vitejs/vite',
    documentation: 'https://vite.dev/guide/'
  },
  {
    id: 'redux-toolkit',
    name: 'Redux Toolkit',
    version: '2.16.0',
    descriptionKey: 'anms.features.redux-toolkit',
    github: 'https://github.com/reduxjs/redux-toolkit',
    documentation: 'https://redux-toolkit.js.org/',
    guide: 'https://redux-toolkit.js.org/tutorials/overview'
  },
  {
    id: 'react-router',
    name: 'React Router',
    version: '8.5.5',
    descriptionKey: 'anms.features.react-router',
    github: 'https://github.com/remix-run/react-router',
    documentation: 'https://reactrouter.com/'
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    version: '5.9.3',
    descriptionKey: 'anms.features.typescript',
    github: 'https://github.com/microsoft/TypeScript',
    documentation: 'https://www.typescriptlang.org/docs/'
  },
  {
    id: 'i18next',
    name: 'i18next',
    version: '27.2.13',
    descriptionKey: 'anms.features.i18next',
    github: 'https://github.com/i18next/i18next',
    documentation: 'https://www.i18next.com/'
  },
  {
    id: 'mui-icons',
    name: 'Material Icons',
    version: '9.6.0',
    descriptionKey: 'anms.features.mui-icons',
    github: 'https://github.com/mui/material-ui',
    documentation: 'https://mui.com/material-ui/material-icons/'
  },
  {
    id: 'vitest',
    name: 'Vitest',
    version: '5.1.2',
    descriptionKey: 'anms.features.vitest',
    github: 'https://github.com/vitest-dev/vitest',
    documentation: 'https://vitest.dev/guide/'
  },
  {
    id: 'playwright',
    name: 'Playwright',
    version: '1.66.0',
    descriptionKey: 'anms.features.playwright',
    github: 'https://github.com/microsoft/playwright',
    documentation: 'https://playwright.dev/docs/intro'
  },
  {
    id: 'themes',
    nameKey: 'anms.features.themes.title',
    descriptionKey: 'anms.features.themes.description',
    documentation: 'https://mui.com/material-ui/customization/theming/',
    guide: 'https://mui.com/material-ui/customization/palette/'
  },
  {
    id: 'lazyloading',
    nameKey: 'anms.features.lazyloading.title',
    descriptionKey: 'anms.features.lazyloading.description',
    documentation: 'https://react.dev/reference/react/lazy'
  },
  {
    id: 'eslint',
    name: 'ESLint',
    version: '10.17.0',
    descriptionKey: 'anms.features.eslint',
    github: 'https://github.com/eslint/eslint',
    documentation: 'https://eslint.org/docs/latest/'
  }
];
