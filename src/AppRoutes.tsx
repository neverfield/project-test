import { Box, CircularProgress } from '@mui/material';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AuthGuard } from './core/auth/AuthGuard';

const AboutPage = lazy(() => import('./features/about/AboutPage'));
const FeatureListPage = lazy(
  () => import('./features/feature-list/FeatureListPage')
);
const SettingsPage = lazy(() => import('./features/settings/SettingsPage'));
const ExamplesLayout = lazy(() => import('./features/examples/ExamplesLayout'));
const TodosPage = lazy(() => import('./features/examples/todos/TodosPage'));
const StockMarketPage = lazy(
  () => import('./features/examples/stock-market/StockMarketPage')
);
const ThemingPage = lazy(
  () => import('./features/examples/theming/ThemingPage')
);
const CrudPage = lazy(() => import('./features/examples/crud/CrudPage'));
const SimpleStateManagementPage = lazy(
  () =>
    import('./features/examples/simple-state-management/SimpleStateManagementPage')
);
const FormPage = lazy(() => import('./features/examples/form/FormPage'));
const NotificationsPage = lazy(
  () => import('./features/examples/notifications/NotificationsPage')
);
const ElementsPage = lazy(
  () => import('./features/examples/elements/ElementsPage')
);
const AuthenticatedPage = lazy(
  () => import('./features/examples/AuthenticatedPage')
);

function RouteLoadingFallback() {
  return (
    <Box
      data-testid="route-loading"
      sx={{ display: 'flex', justifyContent: 'center', py: 8 }}
    >
      <CircularProgress />
    </Box>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/about" replace />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/feature-list" element={<FeatureListPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        <Route path="/examples" element={<ExamplesLayout />}>
          <Route index element={<Navigate to="todos" replace />} />
          <Route path="todos" element={<TodosPage />} />
          <Route path="stock-market" element={<StockMarketPage />} />
          <Route path="theming" element={<ThemingPage />} />
          <Route path="crud" element={<CrudPage />} />
          <Route path="crud/:id" element={<CrudPage />} />
          <Route
            path="simple-state-management"
            element={<SimpleStateManagementPage />}
          />
          <Route path="form" element={<FormPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="elements" element={<ElementsPage />} />
          <Route element={<AuthGuard />}>
            <Route path="authenticated" element={<AuthenticatedPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/about" replace />} />
      </Routes>
    </Suspense>
  );
}
