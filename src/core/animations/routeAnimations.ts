export const ROUTE_ANIMATIONS_ELEMENTS = 'route-animations-elements';

export type RouteAnimationType = 'ALL' | 'PAGE' | 'ELEMENTS' | 'NONE';

export function computeRouteAnimationType(
  pageAnimations: boolean,
  elementsAnimations: boolean
): RouteAnimationType {
  if (pageAnimations && elementsAnimations) {
    return 'ALL';
  }
  if (pageAnimations) {
    return 'PAGE';
  }
  if (elementsAnimations) {
    return 'ELEMENTS';
  }
  return 'NONE';
}
