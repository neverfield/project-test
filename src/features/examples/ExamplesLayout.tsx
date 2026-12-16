import { Box, CircularProgress, Container, Tab, Tabs } from '@mui/material';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation } from 'react-router';
import { selectIsAuthenticated } from '../../core/auth/authSlice';
import { useAppSelector } from '../../core/store/hooks';

const EXAMPLE_TABS: ReadonlyArray<{
  path: string;
  labelKey: string;
  requiresAuth?: boolean;
}> = [
  { path: '/examples/todos', labelKey: 'anms.examples.menu.todos' },
  { path: '/examples/stock-market', labelKey: 'anms.examples.menu.stocks' },
  { path: '/examples/theming', labelKey: 'anms.examples.menu.theming' },
  { path: '/examples/crud', labelKey: 'anms.examples.menu.crud' },
  {
    path: '/examples/simple-state-management',
    labelKey: 'anms.examples.menu.simple-state-management'
  },
  { path: '/examples/form', labelKey: 'anms.examples.menu.form' },
  {
    path: '/examples/notifications',
    labelKey: 'anms.examples.menu.notifications'
  },
  { path: '/examples/elements', labelKey: 'anms.examples.menu.elements' },
  {
    path: '/examples/authenticated',
    labelKey: 'anms.examples.menu.auth',
    requiresAuth: true
  }
];

export default function ExamplesLayout() {
  const { t } = useTranslation(['examples', 'main']);
  const { pathname } = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const activeTab =
    EXAMPLE_TABS.find(
      (tab) => pathname === tab.path || pathname.startsWith(`${tab.path}/`)
    )?.path ?? false;

  return (
    <Container maxWidth="lg">
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          variant="scrollable"
          scrollButtons="auto"
          aria-label={t('anms.examples.title')}
        >
          {EXAMPLE_TABS.map((tab) => {
            const disabled = Boolean(tab.requiresAuth) && !isAuthenticated;
            return (
              <Tab
                key={tab.path}
                value={tab.path}
                label={t(tab.labelKey)}
                component={Link}
                to={tab.path}
                disabled={disabled}
              />
            );
          })}
        </Tabs>
      </Box>

      <Suspense
        fallback={
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        }
      >
        <Outlet />
      </Suspense>
    </Container>
  );
}
