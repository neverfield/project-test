import i18next, { type i18n as I18nInstance } from 'i18next';
import HttpBackend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '../settings/settingsTypes';

function getNormalizedBaseUrl(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export function resolveTranslationLoadPath(
  lngs: string[],
  namespaces: string[],
  baseUrl: string = getNormalizedBaseUrl()
): string {
  const lng = (lngs[0] ?? 'en').toLowerCase();
  const ns = namespaces[0] ?? 'main';
  return ns === 'examples'
    ? `${baseUrl}assets/i18n/examples/${lng}.json`
    : `${baseUrl}assets/i18n/${lng}.json`;
}

let initialized = false;

export function initI18n(initialLanguage = 'en'): I18nInstance {
  if (!initialized) {
    initialized = true;
    void i18next
      .use(HttpBackend)
      .use(initReactI18next)
      .init({
        lng: initialLanguage,
        fallbackLng: 'en',
        supportedLngs: [...SUPPORTED_LANGUAGES],
        lowerCaseLng: true,
        load: 'currentOnly',
        ns: ['main', 'examples'],
        defaultNS: 'main',
        fallbackNS: ['main', 'examples'],
        keySeparator: false,
        nsSeparator: false,
        interpolation: {
          escapeValue: false
        },
        backend: {
          loadPath: (lngs: string[], namespaces: string[]) =>
            resolveTranslationLoadPath(lngs, namespaces)
        },
        react: {
          useSuspense: false
        }
      });
  }
  return i18next;
}

export { i18next };
