import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import arMain from '../../assets/i18n/ar.json';
import deMain from '../../assets/i18n/de.json';
import enMain from '../../assets/i18n/en.json';
import esMain from '../../assets/i18n/es.json';
import frMain from '../../assets/i18n/fr.json';
import heMain from '../../assets/i18n/he.json';
import ptBrMain from '../../assets/i18n/pt-br.json';
import skMain from '../../assets/i18n/sk.json';
import zhCnMain from '../../assets/i18n/zh-cn.json';

import arExamples from '../../assets/i18n/examples/ar.json';
import deExamples from '../../assets/i18n/examples/de.json';
import enExamples from '../../assets/i18n/examples/en.json';
import esExamples from '../../assets/i18n/examples/es.json';
import frExamples from '../../assets/i18n/examples/fr.json';
import heExamples from '../../assets/i18n/examples/he.json';
import ptBrExamples from '../../assets/i18n/examples/pt-br.json';
import skExamples from '../../assets/i18n/examples/sk.json';
import zhCnExamples from '../../assets/i18n/examples/zh-cn.json';

import { SUPPORTED_LANGUAGES } from './rtl';

export const resources = {
  en: { translation: { ...enMain, ...enExamples } },
  de: { translation: { ...deMain, ...deExamples } },
  sk: { translation: { ...skMain, ...skExamples } },
  fr: { translation: { ...frMain, ...frExamples } },
  es: { translation: { ...esMain, ...esExamples } },
  'pt-br': { translation: { ...ptBrMain, ...ptBrExamples } },
  'zh-cn': { translation: { ...zhCnMain, ...zhCnExamples } },
  he: { translation: { ...heMain, ...heExamples } },
  ar: { translation: { ...arMain, ...arExamples } }
} as const;

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: [...SUPPORTED_LANGUAGES],
    lowerCaseLng: true,
    keySeparator: false,
    nsSeparator: false,
    interpolation: {
      escapeValue: false
    }
  });
}

export default i18n;
