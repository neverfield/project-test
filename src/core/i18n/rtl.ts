import createCache, {
  type EmotionCache,
  type StylisPlugin
} from '@emotion/cache';
import type { Direction } from '@mui/material/styles';
import { prefixer } from 'stylis';
import rtlPluginImport from 'stylis-plugin-rtl';

export const RTL_LANGUAGES: ReadonlySet<string> = new Set(['he', 'ar']);

export function isRtlLanguage(language: string): boolean {
  return RTL_LANGUAGES.has(language.toLowerCase());
}

export function getDirectionForLanguage(language: string): Direction {
  return isRtlLanguage(language) ? 'rtl' : 'ltr';
}

function resolveRtlPlugin(): StylisPlugin {
  if (typeof rtlPluginImport === 'function') {
    return rtlPluginImport;
  }
  const maybeWrapped = rtlPluginImport as unknown as {
    default?: StylisPlugin;
  };
  if (typeof maybeWrapped.default === 'function') {
    return maybeWrapped.default;
  }
  throw new Error('Failed to resolve stylis-plugin-rtl function export');
}

const rtlPlugin = resolveRtlPlugin();

export function createDirectionEmotionCache(
  direction: Direction
): EmotionCache {
  if (direction === 'rtl') {
    return createCache({
      key: 'muirtl',
      stylisPlugins: [prefixer, rtlPlugin]
    });
  }
  return createCache({
    key: 'muiltr'
  });
}

let cachedLtr: EmotionCache | null = null;
let cachedRtl: EmotionCache | null = null;

export function getEmotionCacheForDirection(
  direction: Direction
): EmotionCache {
  if (direction === 'rtl') {
    cachedRtl ??= createDirectionEmotionCache('rtl');
    return cachedRtl;
  }
  cachedLtr ??= createDirectionEmotionCache('ltr');
  return cachedLtr;
}
