export const APP_NAME = 'React Material Starter';

export type TranslateFn = (key: string) => string;

export function formatDocumentTitle(
  titleKey: string | undefined,
  translate: TranslateFn,
  appName: string = APP_NAME
): string {
  if (!titleKey) {
    return appName;
  }
  const translated = translate(titleKey);
  if (!translated || translated === titleKey) {
    return appName;
  }
  return `${translated} - ${appName}`;
}

export function setDocumentTitle(
  titleKey: string | undefined,
  translate: TranslateFn,
  appName: string = APP_NAME,
  doc: Document = document
): string {
  const formatted = formatDocumentTitle(titleKey, translate, appName);
  doc.title = formatted;
  return formatted;
}
