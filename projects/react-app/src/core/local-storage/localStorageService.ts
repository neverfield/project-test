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
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return {};
  }
}

export class LocalStorageService {
  static loadInitialState(): HydratedState {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {};
    }

    return Object.keys(window.localStorage).reduce<HydratedState>(
      (state, storageKey) => {
        if (storageKey.includes(APP_PREFIX)) {
          const stateKeys = storageKey
            .replace(APP_PREFIX, '')
            .toLowerCase()
            .split('.')
            .map(toCamelCase);

          let currentStateRef: HydratedState = state;
          stateKeys.forEach((key, index) => {
            if (index === stateKeys.length - 1) {
              currentStateRef[key] = safeJsonParse(
                window.localStorage.getItem(storageKey)
              );
              return;
            }
            const next = currentStateRef[key];
            if (typeof next !== 'object' || next === null) {
              currentStateRef[key] = {};
            }
            currentStateRef = currentStateRef[key] as HydratedState;
          });
        }
        return state;
      },
      {}
    );
  }

  setItem<T>(key: string, value: T): void {
    window.localStorage.setItem(`${APP_PREFIX}${key}`, JSON.stringify(value));
  }

  getItem<T = Record<string, unknown>>(key: string): T {
    return safeJsonParse(
      window.localStorage.getItem(`${APP_PREFIX}${key}`)
    ) as T;
  }

  removeItem(key: string): void {
    window.localStorage.removeItem(`${APP_PREFIX}${key}`);
  }

  testLocalStorage(): void {
    const testValue = 'testValue';
    const testKey = 'testKey';
    const errorMessage = 'localStorage did not return expected value';

    this.setItem(testKey, testValue);
    const retrievedValue = this.getItem<string>(testKey);
    this.removeItem(testKey);

    if (retrievedValue !== testValue) {
      throw new Error(errorMessage);
    }
  }
}

export const localStorageService = new LocalStorageService();
