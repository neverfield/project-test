import { describe, expect, it } from 'vitest';
import {
  computeRouteAnimationType,
  ROUTE_ANIMATIONS_ELEMENTS
} from './routeAnimations';

describe('routeAnimations', () => {
  it('exports the route animations element class name', () => {
    expect(ROUTE_ANIMATIONS_ELEMENTS).toBe('route-animations-elements');
  });

  it('computes ALL when both page and elements animations are enabled', () => {
    expect(computeRouteAnimationType(true, true)).toBe('ALL');
  });

  it('computes PAGE when only page animations are enabled', () => {
    expect(computeRouteAnimationType(true, false)).toBe('PAGE');
  });

  it('computes ELEMENTS when only elements animations are enabled', () => {
    expect(computeRouteAnimationType(false, true)).toBe('ELEMENTS');
  });

  it('computes NONE when both animation flags are disabled', () => {
    expect(computeRouteAnimationType(false, false)).toBe('NONE');
  });
});
