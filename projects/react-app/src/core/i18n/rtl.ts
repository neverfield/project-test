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

export interface LanguageOption {
  value: Language;
  label: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'sk', label: 'Slovenčina' },
  { value: 'fr', label: 'Français' },
  { value: 'es', label: 'Español' },
  { value: 'pt-br', label: 'Português' },
  { value: 'zh-cn', label: '简体中文' },
  { value: 'he', label: 'עברית' },
  { value: 'ar', label: 'اللغة العربية' }
];

export function isRtlLanguage(language: string): boolean {
  const normalized = language.toLowerCase();
  return normalized === 'he' || normalized === 'ar';
}

export function getTextDirection(language: string): 'rtl' | 'ltr' {
  return isRtlLanguage(language) ? 'rtl' : 'ltr';
}
