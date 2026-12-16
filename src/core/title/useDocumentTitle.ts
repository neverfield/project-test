import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { resolveRouteTitleKey } from './routeTitles';
import { setDocumentTitle } from './titleService';

export function useDocumentTitle(): void {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation(['main', 'examples']);

  useEffect(() => {
    const titleKey = resolveRouteTitleKey(pathname);
    const update = () => {
      setDocumentTitle(titleKey, (key) => t(key));
    };

    update();
    i18n.on('languageChanged', update);
    i18n.on('loaded', update);

    return () => {
      i18n.off('languageChanged', update);
      i18n.off('loaded', update);
    };
  }, [pathname, t, i18n]);
}
