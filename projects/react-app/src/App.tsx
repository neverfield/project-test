import { useState } from 'react';
import { Provider } from 'react-redux';
import { RouterProvider, createBrowserRouter } from 'react-router';

import { ErrorBoundary } from './core/error-boundary/ErrorBoundary';
import { GlobalErrorListener } from './core/error-boundary/GlobalErrorListener';
import { notifyError } from './core/notifications/notificationsSlice';
import { createAppStore } from './core/store/store';
import type { AppStore } from './core/store/store';
import { ThemeRegistry } from './core/theme/ThemeRegistry';
import { appRoutes } from './shell/routes';

export interface AppProps {
  store?: AppStore;
  router?: ReturnType<typeof createBrowserRouter>;
}

export function App({
  store: providedStore,
  router: providedRouter
}: AppProps) {
  const [defaultStore] = useState<AppStore>(
    () => providedStore ?? createAppStore()
  );
  const [defaultRouter] = useState<ReturnType<typeof createBrowserRouter>>(
    () =>
      providedRouter ??
      createBrowserRouter(appRoutes, {
        basename: import.meta.env.BASE_URL
      })
  );

  const activeStore = providedStore ?? defaultStore;
  const activeRouter = providedRouter ?? defaultRouter;

  return (
    <Provider store={activeStore}>
      <ThemeRegistry>
        <GlobalErrorListener />
        <ErrorBoundary
          onError={(_error, displayMessage) => {
            activeStore.dispatch(notifyError(displayMessage));
          }}
        >
          <RouterProvider router={activeRouter} />
        </ErrorBoundary>
      </ThemeRegistry>
    </Provider>
  );
}
