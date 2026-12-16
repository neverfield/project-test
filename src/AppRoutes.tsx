import { Box, CircularProgress } from '@mui/material';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AuthGuard } from './core/auth/AuthGuard';
import { ExamplePlaceholderPage } from './features/examples/ExamplePlaceholderPage';

const AboutPage = lazy(() => import('./features/about/AboutPage'));
const FeatureListPage = lazy(
  () => import('./features/feature-list/FeatureListPage')
);
const SettingsPage = lazy(() => import('./features/settings/SettingsPage'));
const ExamplesLayout = lazy(() => import('./features/examples/ExamplesLayout'));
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
          <Route
            path="todos"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.todos.example" />
            }
          />
          <Route
            path="stock-market"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.stocks.title" />
            }
          />
          <Route
            path="theming"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.theming.parent.title" />
            }
          />
          <Route
            path="crud"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.crud.title" />
            }
          />
          <Route
            path="crud/:id"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.crud.title" />
            }
          />
          <Route
            path="simple-state-management"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.simple-state-management.title" />
            }
          />
          <Route
            path="form"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.form.title" />
            }
          />
          <Route
            path="notifications"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.notifications.title" />
            }
          />
          <Route
            path="elements"
            element={
              <ExamplePlaceholderPage titleKey="anms.examples.elements.title" />
            }
          />
          <Route element={<AuthGuard />}>
            <Route path="authenticated" element={<AuthenticatedPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/about" replace />} />
      </Routes>
    </Suspense>
  );
}
