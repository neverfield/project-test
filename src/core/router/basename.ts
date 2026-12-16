export function resolveRouterBasename(
  pathname: string = window.location.pathname,
  configuredBase: string = import.meta.env.BASE_URL
): string {
  const normalized = configuredBase.replace(/\/+$/, '');
  if (
    normalized &&
    normalized !== '/' &&
    (pathname === normalized || pathname.startsWith(`${normalized}/`))
  ) {
    return normalized;
  }
  return '/';
}

export function resolveAssetUrl(
  assetPath: string,
  configuredBase: string = import.meta.env.BASE_URL
): string {
  const base = configuredBase.endsWith('/')
    ? configuredBase
    : `${configuredBase}/`;
  const cleanAsset = assetPath.replace(/^\/+/, '');
  return `${base}${cleanAsset}`;
}
