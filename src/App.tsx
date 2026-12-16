import { useMemo } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import type { i18n as I18nInstance } from 'i18next';
import { AppRoutes } from './AppRoutes';
import { AppErrorBoundary } from './core/error-boundary/AppErrorBoundary';
import { initI18n } from './core/i18n/i18n';
import { ThemeDirectionProvider } from './core/i18n/ThemeDirectionProvider';
import { notifyError } from './core/notifications/notificationsSlice';
import { resolveRouterBasename } from './core/router/basename';
import { createAppStore, type AppStore } from './core/store/store';
import { AppShell } from './layout/AppShell';

export interface AppContentProps {
  store: AppStore;
  i18nInstance: I18nInstance;
}

export function AppContent({ store, i18nInstance }: AppContentProps) {
  return (
    <I18nextProvider i18n={i18nInstance}>
      <Provider store={store}>
        <ThemeDirectionProvider>
          <AppErrorBoundary
            onError={(_error, displayMessage) => {
              store.dispatch(notifyError(displayMessage));
            }}
          >
            <AppShell>
              <AppRoutes />
            </AppShell>
          </AppErrorBoundary>
        </ThemeDirectionProvider>
      </Provider>
    </I18nextProvider>
  );
}

export interface AppProps {
  store?: AppStore;
  i18nInstance?: I18nInstance;
  basename?: string;
}

export function App({ store, i18nInstance, basename }: AppProps = {}) {
  const resolvedStore = useMemo(() => store ?? createAppStore(), [store]);
  const resolvedI18n = useMemo(
    () => i18nInstance ?? initI18n(resolvedStore.getState().settings.language),
    [i18nInstance, resolvedStore]
  );
  const resolvedBasename = basename ?? resolveRouterBasename();

  return (
    <BrowserRouter basename={resolvedBasename}>
      <AppContent store={resolvedStore} i18nInstance={resolvedI18n} />
    </BrowserRouter>
  );
}
