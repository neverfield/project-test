export interface RouteTitleEntry {
  pattern: RegExp;
  titleKey: string;
}

export const ROUTE_TITLES: readonly RouteTitleEntry[] = [
  { pattern: /^\/about\/?$/, titleKey: 'anms.menu.about' },
  { pattern: /^\/feature-list\/?$/, titleKey: 'anms.menu.features' },
  { pattern: /^\/settings\/?$/, titleKey: 'anms.menu.settings' },
  { pattern: /^\/examples\/todos\/?$/, titleKey: 'anms.examples.menu.todos' },
  {
    pattern: /^\/examples\/stock-market\/?$/,
    titleKey: 'anms.examples.menu.stocks'
  },
  {
    pattern: /^\/examples\/theming\/?$/,
    titleKey: 'anms.examples.menu.theming'
  },
  {
    pattern: /^\/examples\/crud(?:\/[^/]*)?\/?$/,
    titleKey: 'anms.examples.menu.crud'
  },
  {
    pattern: /^\/examples\/simple-state-management\/?$/,
    titleKey: 'anms.examples.menu.simple-state-management'
  },
  { pattern: /^\/examples\/form\/?$/, titleKey: 'anms.examples.menu.form' },
  {
    pattern: /^\/examples\/notifications\/?$/,
    titleKey: 'anms.examples.menu.notifications'
  },
  {
    pattern: /^\/examples\/elements\/?$/,
    titleKey: 'anms.examples.menu.elements'
  },
  {
    pattern: /^\/examples\/authenticated\/?$/,
    titleKey: 'anms.examples.menu.auth'
  },
  { pattern: /^\/examples\/?$/, titleKey: 'anms.examples.title' }
];

export function resolveRouteTitleKey(pathname: string): string | undefined {
  const match = ROUTE_TITLES.find((entry) => entry.pattern.test(pathname));
  return match?.titleKey;
}
