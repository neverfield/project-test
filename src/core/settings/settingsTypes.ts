export const NIGHT_MODE_THEME = 'BLACK-THEME' as const;

export const SUPPORTED_LANGUAGES = [
  'en',
  'de',
  'sk',
  'fr',
  'es',
  'pt-br',
  'zh-cn',
  'he',
  'ar'
] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const AVAILABLE_THEMES = [
  'DEFAULT-THEME',
  'LIGHT-THEME',
  'BLACK-THEME',
  'NATURE-THEME'
] as const;

export type ThemeName = (typeof AVAILABLE_THEMES)[number];

export type EffectiveTheme =
  'default-theme' | 'light-theme' | 'black-theme' | 'nature-theme';

export interface SettingsState {
  language: Language;
  theme: ThemeName;
  autoNightMode: boolean;
  nightTheme: ThemeName;
  stickyHeader: boolean;
  pageAnimations: boolean;
  pageAnimationsDisabled: boolean;
  elementsAnimations: boolean;
  hour: number;
}

export function isSupportedLanguage(value: unknown): value is Language {
  return (
    typeof value === 'string' &&
    (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
  );
}

export function isAvailableTheme(value: unknown): value is ThemeName {
  return (
    typeof value === 'string' &&
    (AVAILABLE_THEMES as readonly string[]).includes(value)
  );
}
