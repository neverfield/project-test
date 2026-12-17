import { describe, expect, it } from 'vitest';

import {
  LocalStorageService,
  localStorageService
} from './localStorageService';

describe('LocalStorageService', () => {
  it('tests localStorage roundtrip cleanly', () => {
    expect(() => localStorageService.testLocalStorage()).not.toThrow();
  });

  it('sets, gets, and removes prefixed items', () => {
    localStorageService.setItem('TEST', 'item');
    expect(window.localStorage.getItem('ANMS-TEST')).toBe('"item"');
    expect(localStorageService.getItem('TEST')).toBe('item');

    localStorageService.removeItem('TEST');
    expect(localStorageService.getItem('TEST')).toEqual({});
  });

  it('loads flat and nested ANMS-* state with camelCase keys', () => {
    localStorageService.setItem('AUTH', { isAuthenticated: true });
    localStorageService.setItem('EXAMPLES.TODOS', {
      items: [{ id: '1', name: 'Ship React shell', done: false }],
      filter: 'ALL'
    });
    localStorageService.setItem('TEST.SUB-PROP.SUB-SUB-PROP', 'value');
    window.localStorage.setItem('OTHER-KEY', '"ignored"');

    expect(LocalStorageService.loadInitialState()).toEqual({
      auth: { isAuthenticated: true },
      examples: {
        todos: {
          items: [{ id: '1', name: 'Ship React shell', done: false }],
          filter: 'ALL'
        }
      },
      test: {
        subProp: {
          subSubProp: 'value'
        }
      }
    });
  });

  it('handles malformed JSON safely without throwing', () => {
    window.localStorage.setItem('ANMS-SETTINGS', '{not valid json');
    expect(LocalStorageService.loadInitialState()).toEqual({
      settings: {}
    });
  });
});
