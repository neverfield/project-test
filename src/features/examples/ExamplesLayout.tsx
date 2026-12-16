import {
  Box,
  CircularProgress,
  Container,
  FormControl,
  MenuItem,
  Select,
  Tab,
  Tabs,
  type SelectChangeEvent
} from '@mui/material';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { selectIsAuthenticated } from '../../core/auth/authSlice';
import { useAppSelector } from '../../core/store/hooks';

interface ExampleTabItem {
  path: string;
  labelKey: string;
  requiresAuth?: boolean;
}

const EXAMPLE_TABS: ReadonlyArray<ExampleTabItem> = [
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
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const activeTab =
    EXAMPLE_TABS.find(
      (tab) => pathname === tab.path || pathname.startsWith(`${tab.path}/`)
    )?.path ?? false;

  const handleMobileNavChange = (event: SelectChangeEvent) => {
    void navigate(event.target.value);
  };

  return (
    <Container maxWidth="lg" data-testid="examples-layout">
      <Box
        component="nav"
        aria-label={t('anms.examples.title')}
        sx={{
          display: { xs: 'none', sm: 'block' },
          borderBottom: 1,
          borderColor: 'divider',
          mb: 3
        }}
      >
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
                sx={{ minWidth: { sm: 0, md: 120 }, px: 2 }}
              />
            );
          })}
        </Tabs>
      </Box>

      <Box
        component="nav"
        aria-label={`${t('anms.examples.title')} mobile navigation`}
        sx={{
          display: { xs: 'flex', sm: 'none' },
          justifyContent: 'center',
          mb: 3
        }}
      >
        <FormControl fullWidth size="small" sx={{ maxWidth: 320 }}>
          <Select
            value={activeTab || '/examples/todos'}
            onChange={handleMobileNavChange}
            inputProps={{
              'aria-label': t('anms.examples.title'),
              'data-testid': 'examples-mobile-nav'
            }}
          >
            {EXAMPLE_TABS.map((tab) => {
              const disabled = Boolean(tab.requiresAuth) && !isAuthenticated;
              return (
                <MenuItem key={tab.path} value={tab.path} disabled={disabled}>
                  {t(tab.labelKey)}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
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
