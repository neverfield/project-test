import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { APP_PREFIX, LocalStorageService } from './localStorageService';

describe('LocalStorageService', () => {
  let service: LocalStorageService;

  beforeEach(() => {
    window.localStorage.clear();
    service = new LocalStorageService();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('executes testLocalStorage without throwing', () => {
    expect(() => {
      service.testLocalStorage();
    }).not.toThrow();
    expect(window.localStorage.getItem(`${APP_PREFIX}testKey`)).toBeNull();
  });

  it('gets, sets, and removes prefixed items', () => {
    service.setItem('TEST', 'item');
    expect(window.localStorage.getItem('ANMS-TEST')).toBe('"item"');
    expect(service.getItem('TEST')).toBe('item');

    service.removeItem('TEST');
    expect(service.getItem('TEST')).toEqual({});
  });

  it('hydrates top-level ANMS-* keys into initial state', () => {
    service.setItem('AUTH', { isAuthenticated: true });
    service.setItem('SETTINGS', { theme: 'BLACK-THEME', language: 'he' });
    window.localStorage.setItem('OTHER-KEY', JSON.stringify({ ignored: true }));

    expect(LocalStorageService.loadInitialState()).toEqual({
      auth: { isAuthenticated: true },
      settings: { theme: 'BLACK-THEME', language: 'he' }
    });
  });

  it('hydrates nested dot-delimited keys', () => {
    service.setItem('TEST.PROP1.PROP2', 'value');
    expect(LocalStorageService.loadInitialState()).toEqual({
      test: { prop1: { prop2: 'value' } }
    });
  });

  it('camelCases hyphenated property segments', () => {
    service.setItem('TEST.SUB-PROP.SUB-SUB-PROP', 'value');
    expect(LocalStorageService.loadInitialState()).toEqual({
      test: { subProp: { subSubProp: 'value' } }
    });
  });

  it('handles malformed JSON safely without throwing', () => {
    window.localStorage.setItem('ANMS-BROKEN', '{not-valid-json');
    expect(LocalStorageService.loadInitialState()).toEqual({
      broken: {}
    });
  });
});
