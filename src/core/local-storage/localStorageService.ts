export const APP_PREFIX = 'ANMS-';

export type HydratedState = Record<string, unknown>;

function toCamelCase(segment: string): string {
  return segment
    .split('-')
    .map((token, index) =>
      index === 0 ? token : token.charAt(0).toUpperCase() + token.slice(1)
    )
    .join('');
}

function safeJsonParse(raw: string | null): unknown {
  if (raw === null || raw === '') {
    return {};
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return {};
  }
}

export class LocalStorageService {
  static loadInitialState(
    storage: Storage = window.localStorage
  ): HydratedState {
    const state: HydratedState = {};

    for (let i = 0; i < storage.length; i += 1) {
      const storageKey = storage.key(i);
      if (!storageKey || !storageKey.startsWith(APP_PREFIX)) {
        continue;
      }

      const stateKeys = storageKey
        .slice(APP_PREFIX.length)
        .toLowerCase()
        .split('.')
        .map(toCamelCase);

      let currentRef: Record<string, unknown> = state;
      stateKeys.forEach((key, index) => {
        if (index === stateKeys.length - 1) {
          currentRef[key] = safeJsonParse(storage.getItem(storageKey));
          return;
        }
        const existing = currentRef[key];
        if (
          typeof existing !== 'object' ||
          existing === null ||
          Array.isArray(existing)
        ) {
          currentRef[key] = {};
        }
        currentRef = currentRef[key] as Record<string, unknown>;
      });
    }

    return state;
  }

  private readonly storage: Storage;

  constructor(storage: Storage = window.localStorage) {
    this.storage = storage;
  }

  setItem(key: string, value: unknown): void {
    this.storage.setItem(`${APP_PREFIX}${key}`, JSON.stringify(value));
  }

  getItem(key: string): unknown {
    return safeJsonParse(this.storage.getItem(`${APP_PREFIX}${key}`));
  }

  removeItem(key: string): void {
    this.storage.removeItem(`${APP_PREFIX}${key}`);
  }

  testLocalStorage(): void {
    const testValue = 'testValue';
    const testKey = 'testKey';
    const errorMessage = 'localStorage did not return expected value';

    this.setItem(testKey, testValue);
    const retrievedValue = this.getItem(testKey);
    this.removeItem(testKey);

    if (retrievedValue !== testValue) {
      throw new Error(errorMessage);
    }
  }
}

export const localStorageService = new LocalStorageService();
