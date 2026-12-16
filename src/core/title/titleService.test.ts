import { describe, expect, it } from 'vitest';
import { resolveRouteTitleKey } from './routeTitles';
import {
  APP_NAME,
  formatDocumentTitle,
  setDocumentTitle
} from './titleService';

describe('titleService and routeTitles', () => {
  it('maps core and example paths to translation title keys', () => {
    expect(resolveRouteTitleKey('/about')).toBe('anms.menu.about');
    expect(resolveRouteTitleKey('/feature-list')).toBe('anms.menu.features');
    expect(resolveRouteTitleKey('/settings')).toBe('anms.menu.settings');
    expect(resolveRouteTitleKey('/examples/todos')).toBe(
      'anms.examples.menu.todos'
    );
    expect(resolveRouteTitleKey('/examples/crud')).toBe(
      'anms.examples.menu.crud'
    );
    expect(resolveRouteTitleKey('/examples/crud/123')).toBe(
      'anms.examples.menu.crud'
    );
    expect(resolveRouteTitleKey('/examples/authenticated')).toBe(
      'anms.examples.menu.auth'
    );
    expect(resolveRouteTitleKey('/unknown-route')).toBeUndefined();
  });

  it('formats title as "<Translated> - <AppName>" when translation resolves', () => {
    const translate = (key: string) =>
      key === 'anms.menu.settings' ? 'Settings' : key;
    expect(formatDocumentTitle('anms.menu.settings', translate)).toBe(
      `Settings - ${APP_NAME}`
    );
  });

  it('falls back to APP_NAME when title key is absent or untranslated', () => {
    const identity = (key: string) => key;
    expect(formatDocumentTitle(undefined, identity)).toBe(APP_NAME);
    expect(formatDocumentTitle('anms.menu.about', identity)).toBe(APP_NAME);
  });

  it('sets document.title via setDocumentTitle', () => {
    const translate = (key: string) =>
      key === 'anms.menu.about' ? 'אודות' : key;
    const result = setDocumentTitle('anms.menu.about', translate);
    expect(result).toBe(`אודות - ${APP_NAME}`);
    expect(document.title).toBe(`אודות - ${APP_NAME}`);
  });
});
