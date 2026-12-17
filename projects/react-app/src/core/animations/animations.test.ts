import { describe, expect, it } from 'vitest';

import { getRouteAnimationType, isIEorEdgeOrSafari } from './animations';

describe('animations', () => {
  it('computes route animation type from page and elements flags', () => {
    expect(getRouteAnimationType(false, false)).toBe('NONE');
    expect(getRouteAnimationType(true, true)).toBe('ALL');
    expect(getRouteAnimationType(true, false)).toBe('PAGE');
    expect(getRouteAnimationType(false, true)).toBe('ELEMENTS');
  });

  it('detects IE, Edge, and Safari while excluding Chrome and Firefox', () => {
    expect(
      isIEorEdgeOrSafari(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'
      )
    ).toBe(true);
    expect(
      isIEorEdgeOrSafari(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0'
      )
    ).toBe(true);
    expect(
      isIEorEdgeOrSafari(
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      )
    ).toBe(false);
    expect(
      isIEorEdgeOrSafari(
        'Mozilla/5.0 (X11; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0'
      )
    ).toBe(false);
  });
});
