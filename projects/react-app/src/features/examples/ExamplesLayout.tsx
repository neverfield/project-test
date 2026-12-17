import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { SelectChangeEvent } from '@mui/material/Select';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';

import { selectIsAuthenticated } from '../../core/auth/authSlice';
import { useAppSelector } from '../../core/store/hooks';

export interface ExampleNavItem {
  link: string;
  labelKey: string;
  auth?: boolean;
}

const EXAMPLE_NAV_ITEMS: readonly ExampleNavItem[] = [
  { link: 'todos', labelKey: 'anms.examples.menu.todos' },
  { link: 'stock-market', labelKey: 'anms.examples.menu.stocks' },
  { link: 'theming', labelKey: 'anms.examples.menu.theming' },
  { link: 'crud', labelKey: 'anms.examples.menu.crud' },
  {
    link: 'simple-state-management',
    labelKey: 'anms.examples.menu.simple-state-management'
  },
  { link: 'form', labelKey: 'anms.examples.menu.form' },
  { link: 'notifications', labelKey: 'anms.examples.menu.notifications' },
  { link: 'elements', labelKey: 'anms.examples.menu.elements' },
  { link: 'authenticated', labelKey: 'anms.examples.menu.auth', auth: true }
];

function getActiveTab(pathname: string): string | false {
  const match = pathname.match(/^\/examples\/([^/]+)/);
  const segment = match?.[1];
  if (segment && EXAMPLE_NAV_ITEMS.some((item) => item.link === segment)) {
    return segment;
  }
  return false;
}

export function ExamplesLayout() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();

  const activeTab = getActiveTab(location.pathname);

  const handleMobileSelect = (event: SelectChangeEvent<string>) => {
    void navigate(`/examples/${event.target.value}`);
  };

  return (
    <Box>
      <Box
        component="nav"
        aria-label={t('anms.examples.title')}
        sx={{
          display: { xs: 'none', sm: 'flex' },
          borderBottom: 1,
          borderColor: 'divider',
          mb: 2.5
        }}
      >
        <Tabs
          value={activeTab}
          variant="scrollable"
          scrollButtons="auto"
          indicatorColor="primary"
          textColor="inherit"
          sx={{ width: '100%' }}
        >
          {EXAMPLE_NAV_ITEMS.map((item) => {
            const isDisabled = Boolean(item.auth && !isAuthenticated);
            return (
              <Tab
                key={item.link}
                value={item.link}
                label={t(item.labelKey)}
                component={Link}
                to={`/examples/${item.link}`}
                disabled={isDisabled}
                aria-disabled={isDisabled ? 'true' : undefined}
                onClick={(event) => {
                  if (isDisabled) {
                    event.preventDefault();
                  }
                }}
                sx={{
                  minWidth: { sm: 0, md: 120 },
                  px: 2,
                  textTransform: 'none',
                  fontWeight: 500
                }}
              />
            );
          })}
        </Tabs>
      </Box>

      <Box
        component="nav"
        className="nav-responsive"
        aria-label={t('anms.examples.title')}
        sx={{
          display: { xs: 'flex', sm: 'none' },
          justifyContent: 'center',
          borderBottom: `1px solid ${theme.palette.primary.main}`,
          mb: 2.5,
          px: 2.5,
          py: 1
        }}
      >
        <Select
          value={activeTab || 'todos'}
          onChange={handleMobileSelect}
          variant="standard"
          fullWidth
          inputProps={{ 'aria-label': t('anms.examples.title') }}
        >
          {EXAMPLE_NAV_ITEMS.map((item) => {
            const isDisabled = Boolean(item.auth && !isAuthenticated);
            return (
              <MenuItem key={item.link} value={item.link} disabled={isDisabled}>
                {t(item.labelKey)}
              </MenuItem>
            );
          })}
        </Select>
      </Box>

      <Outlet />
    </Box>
  );
}
