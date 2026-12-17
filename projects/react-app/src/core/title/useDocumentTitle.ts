import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { env } from '../config/env';

export function useDocumentTitle(titleKey?: string): void {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    if (titleKey) {
      const translatedTitle = t(titleKey);
      if (translatedTitle && translatedTitle !== titleKey) {
        document.title = `${translatedTitle} - ${env.appName}`;
        return;
      }
    }
    document.title = env.appName;
  }, [titleKey, t, i18n.language]);
}
