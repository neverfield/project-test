export type RouteAnimationType = 'ALL' | 'PAGE' | 'ELEMENTS' | 'NONE';

export const ROUTE_ANIMATIONS_ELEMENTS = 'route-animations-elements';

export function getRouteAnimationType(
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

export function isIEorEdgeOrSafari(
  userAgent: string = typeof navigator !== 'undefined'
    ? navigator.userAgent
    : ''
): boolean {
  const ua = userAgent.toLowerCase();
  const isIE = ua.includes('msie') || ua.includes('trident/');
  const isEdge = ua.includes('edg/') || ua.includes('edge/');
  const isSafari =
    ua.includes('safari') &&
    !ua.includes('chrome') &&
    !ua.includes('chromium') &&
    !ua.includes('crios') &&
    !ua.includes('android');

  return isIE || isEdge || isSafari;
}
