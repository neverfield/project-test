import { createInstance, type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import arMain from '../../public/assets/i18n/ar.json';
import deMain from '../../public/assets/i18n/de.json';
import enMain from '../../public/assets/i18n/en.json';
import arExamples from '../../public/assets/i18n/examples/ar.json';
import deExamples from '../../public/assets/i18n/examples/de.json';
import enExamples from '../../public/assets/i18n/examples/en.json';
import heExamples from '../../public/assets/i18n/examples/he.json';
import heMain from '../../public/assets/i18n/he.json';

export function createTestI18n(initialLanguage = 'en'): I18nInstance {
  const instance = createInstance();
  void instance.use(initReactI18next).init({
    lng: initialLanguage,
    fallbackLng: 'en',
    ns: ['main', 'examples'],
    defaultNS: 'main',
    fallbackNS: ['main', 'examples'],
    keySeparator: false,
    nsSeparator: false,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    resources: {
      en: { main: enMain, examples: enExamples },
      he: { main: heMain, examples: heExamples },
      ar: { main: arMain, examples: arExamples },
      de: { main: deMain, examples: deExamples }
    }
  });
  return instance;
}
