import { act, render } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestI18n } from '../../test/testI18n';
import { changeLanguage } from '../settings/settingsSlice';
import { createAppStore } from '../store/store';
import { resolveTranslationLoadPath } from './i18n';
import {
  createDirectionEmotionCache,
  getDirectionForLanguage,
  isRtlLanguage
} from './rtl';
import { ThemeDirectionProvider } from './ThemeDirectionProvider';

describe('RTL and i18n support', () => {
  afterEach(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';
    window.localStorage.clear();
  });

  it('identifies Hebrew and Arabic as RTL and all other supported locales as LTR', () => {
    expect(isRtlLanguage('he')).toBe(true);
    expect(isRtlLanguage('ar')).toBe(true);
    expect(isRtlLanguage('HE')).toBe(true);
    expect(getDirectionForLanguage('he')).toBe('rtl');
    expect(getDirectionForLanguage('ar')).toBe('rtl');

    for (const lng of ['en', 'de', 'sk', 'fr', 'es', 'pt-br', 'zh-cn']) {
      expect(isRtlLanguage(lng)).toBe(false);
      expect(getDirectionForLanguage(lng)).toBe('ltr');
    }
  });

  it('creates distinct Emotion caches for ltr and rtl', () => {
    const ltrCache = createDirectionEmotionCache('ltr');
    const rtlCache = createDirectionEmotionCache('rtl');
    expect(ltrCache.key).toBe('muiltr');
    expect(rtlCache.key).toBe('muirtl');
  });

  it('resolves i18n load paths for main and examples namespaces with base path', () => {
    expect(resolveTranslationLoadPath(['en'], ['main'], '/')).toBe(
      '/assets/i18n/en.json'
    );
    expect(resolveTranslationLoadPath(['he'], ['examples'], '/')).toBe(
      '/assets/i18n/examples/he.json'
    );
    expect(
      resolveTranslationLoadPath(
        ['pt-br'],
        ['main'],
        '/angular-ngrx-material-starter/'
      )
    ).toBe('/angular-ngrx-material-starter/assets/i18n/pt-br.json');
  });

  it('sets document dir="rtl" for Hebrew and Arabic and resets to dir="ltr" for English/German', () => {
    const store = createAppStore();
    const i18n = createTestI18n('en');

    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <Provider store={store}>
          <ThemeDirectionProvider>
            <div>Content</div>
          </ThemeDirectionProvider>
        </Provider>
      </I18nextProvider>
    );

    expect(document.documentElement.dir).toBe('ltr');
    expect(document.documentElement.lang).toBe('en');

    act(() => {
      store.dispatch(changeLanguage('he'));
    });
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('he');
    expect(container.querySelector('[data-theme]')).toHaveAttribute(
      'dir',
      'rtl'
    );

    act(() => {
      store.dispatch(changeLanguage('ar'));
    });
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');

    act(() => {
      store.dispatch(changeLanguage('de'));
    });
    expect(document.documentElement.dir).toBe('ltr');
    expect(document.documentElement.lang).toBe('de');
  });
});
