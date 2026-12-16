import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ArticleIcon from '@mui/icons-material/Article';
import GitHubIcon from '@mui/icons-material/GitHub';
import MenuIcon from '@mui/icons-material/Menu';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import SettingsIcon from '@mui/icons-material/Settings';
import SmartDisplayIcon from '@mui/icons-material/SmartDisplay';
import TagIcon from '@mui/icons-material/Tag';
import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Toolbar,
  Tooltip,
  Typography,
  type SelectChangeEvent
} from '@mui/material';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useNavigate } from 'react-router';
import {
  authLogin,
  authLogout,
  selectIsAuthenticated
} from '../core/auth/authSlice';
import { resolveAssetUrl } from '../core/router/basename';
import {
  changeLanguage,
  selectSettingsLanguage,
  selectSettingsStickyHeader
} from '../core/settings/settingsSlice';
import {
  SUPPORTED_LANGUAGES,
  isSupportedLanguage
} from '../core/settings/settingsTypes';
import { useAppDispatch, useAppSelector } from '../core/store/hooks';
import { useAutoNightMode } from '../core/settings/useAutoNightMode';
import { useDocumentTitle } from '../core/title/useDocumentTitle';
import { NotificationSnackbar } from '../core/notifications/NotificationSnackbar';

const DRAWER_WIDTH = 250;
const APP_VERSION = '12.4.0';

const NAVIGATION_ITEMS = [
  { link: '/about', labelKey: 'anms.menu.about' },
  { link: '/feature-list', labelKey: 'anms.menu.features' },
  { link: '/examples', labelKey: 'anms.menu.examples' }
] as const;

const SIDENAV_ITEMS = [
  ...NAVIGATION_ITEMS,
  { link: '/settings', labelKey: 'anms.menu.settings' }
] as const;

const FOOTER_LINKS = [
  {
    href: 'https://www.github.com/tomastrajan',
    label: 'Github',
    icon: <GitHubIcon fontSize="small" />
  },
  {
    href: 'https://www.medium.com/@tomastrajan',
    label: 'Medium',
    icon: <ArticleIcon fontSize="small" />
  },
  {
    href: 'https://www.twitter.com/tomastrajan',
    label: 'Twitter',
    icon: <TagIcon fontSize="small" />
  },
  {
    href: 'https://www.youtube.com/channel/UC7XgRHIVoqnh3U5Vmly9ofQ',
    label: 'Youtube',
    icon: <SmartDisplayIcon fontSize="small" />
  },
  {
    href: 'https://www.instagram.com/tomastrajan',
    label: 'Instagram',
    icon: <PhotoCameraIcon fontSize="small" />
  },
  {
    href: 'https://www.slides.com/tomastrajan',
    label: 'Slides',
    icon: <PlayCircleIcon fontSize="small" />
  }
] as const;

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { t } = useTranslation(['main', 'examples']);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const stickyHeader = useAppSelector(selectSettingsStickyHeader);
  const language = useAppSelector(selectSettingsLanguage);

  const [sidenavOpen, setSidenavOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(
    null
  );

  useAutoNightMode();
  useDocumentTitle();

  const logoSrc = resolveAssetUrl('assets/logo.png');
  const currentYear = new Date().getFullYear();

  const handleLoginClick = () => {
    dispatch(authLogin());
  };

  const handleUserMenuOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  const handleLogoutClick = () => {
    handleUserMenuClose();
    dispatch(authLogout());
    void navigate('/about');
  };

  const handleLanguageChange = (event: SelectChangeEvent) => {
    const next = event.target.value;
    if (isSupportedLanguage(next)) {
      dispatch(changeLanguage(next));
    }
  };

  return (
    <Box
      data-testid="app-shell"
      data-sticky-header={String(stickyHeader)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        flex: '1 1 auto'
      }}
    >
      <Drawer
        open={sidenavOpen}
        onClose={() => {
          setSidenavOpen(false);
        }}
        ModalProps={{ keepMounted: true }}
        slotProps={{
          paper: {
            sx: { width: DRAWER_WIDTH }
          }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            height: 64,
            px: 2
          }}
        >
          <Box
            component="img"
            src={logoSrc}
            alt="App logo"
            sx={{ width: 40, height: 40 }}
          />
          <Typography variant="h6" noWrap>
            {t('anms.title.short')}
          </Typography>
        </Box>
        <Divider />
        <List disablePadding>
          {SIDENAV_ITEMS.map((item) => (
            <ListItemButton
              key={item.link}
              component={NavLink}
              to={item.link}
              onClick={() => {
                setSidenavOpen(false);
              }}
              sx={{
                '&.active': {
                  bgcolor: 'secondary.main',
                  color: 'secondary.contrastText',
                  '&:hover': {
                    bgcolor: 'secondary.dark'
                  }
                }
              }}
            >
              <ListItemText primary={t(item.labelKey)} />
            </ListItemButton>
          ))}
          <ListItemButton
            component="a"
            href="https://github.com/tomastrajan/angular-ngrx-material-starter"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              setSidenavOpen(false);
            }}
          >
            <ListItemText primary="Github" />
          </ListItemButton>
        </List>
      </Drawer>

      <AppBar
        position={stickyHeader ? 'fixed' : 'static'}
        elevation={stickyHeader ? 4 : 0}
        color="primary"
        data-testid="app-toolbar"
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Open navigation menu"
            onClick={() => {
              setSidenavOpen(true);
            }}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            component={Link}
            to="/about"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1.5,
              color: 'inherit',
              textDecoration: 'none',
              flexGrow: 1,
              minWidth: 0
            }}
          >
            <Box
              component="img"
              src={logoSrc}
              alt="App logo"
              sx={{ width: 38, height: 38, flexShrink: 0 }}
            />
            <Typography
              variant="h6"
              component="span"
              noWrap
              sx={{ display: { xs: 'none', sm: 'inline', md: 'none' } }}
            >
              {t('anms.title.short')}
            </Typography>
            <Typography
              variant="h6"
              component="span"
              noWrap
              sx={{ display: { xs: 'none', md: 'inline' } }}
            >
              {t('anms.title.long')}
            </Typography>
          </Box>

          <Box
            component="nav"
            aria-label="Primary navigation"
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 1
            }}
          >
            {NAVIGATION_ITEMS.map((item) => (
              <Button
                key={item.link}
                component={NavLink}
                to={item.link}
                color="inherit"
                sx={{
                  '&.active': {
                    bgcolor: 'secondary.main',
                    color: 'secondary.contrastText'
                  }
                }}
              >
                {t(item.labelKey)}
              </Button>
            ))}
          </Box>

          {!isAuthenticated ? (
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={handleLoginClick}
              sx={{ borderColor: 'currentColor', flexShrink: 0 }}
            >
              {t('anms.menu.login')}
            </Button>
          ) : (
            <>
              <IconButton
                color="inherit"
                aria-label="User menu"
                aria-controls={userMenuAnchor ? 'toolbar-user-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={Boolean(userMenuAnchor)}
                onClick={handleUserMenuOpen}
              >
                <AccountCircleIcon />
              </IconButton>
              <Menu
                id="toolbar-user-menu"
                anchorEl={userMenuAnchor}
                open={Boolean(userMenuAnchor)}
                onClose={handleUserMenuClose}
              >
                <MenuItem onClick={handleLogoutClick}>
                  <PowerSettingsNewIcon fontSize="small" sx={{ mr: 1 }} />
                  {t('anms.menu.logout')}
                </MenuItem>
              </Menu>
            </>
          )}

          <Tooltip title={t('anms.menu.settings')}>
            <IconButton
              component={Link}
              to="/settings"
              color="inherit"
              aria-label={t('anms.menu.settings')}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              <SettingsIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title={t('anms.header.github')}>
            <IconButton
              component="a"
              href="https://github.com/tomastrajan/angular-ngrx-material-starter"
              target="_blank"
              rel="noopener noreferrer"
              color="inherit"
              aria-label={t('anms.header.github')}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              <GitHubIcon />
            </IconButton>
          </Tooltip>

          <Select
            value={language}
            onChange={handleLanguageChange}
            size="small"
            variant="standard"
            disableUnderline
            inputProps={{
              'aria-label': 'Locale',
              'data-testid': 'toolbar-language-select'
            }}
            sx={{
              color: 'inherit',
              minWidth: 56,
              fontSize: '0.875rem',
              '& .MuiSelect-icon': { color: 'inherit' }
            }}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <MenuItem key={lang} value={lang}>
                {lang.toUpperCase()}
              </MenuItem>
            ))}
          </Select>
        </Toolbar>
      </AppBar>

      {stickyHeader && <Toolbar />}

      <Box component="main" sx={{ flex: '1 0 auto', py: 3 }}>
        {children}
      </Box>

      <Box
        component="footer"
        data-testid="app-footer"
        sx={{
          flex: '0 0 auto',
          bgcolor: 'primary.dark',
          color: 'primary.light',
          py: 3,
          px: 2,
          textAlign: 'center'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: { xs: 1.5, md: 3 },
            mb: 2
          }}
        >
          {FOOTER_LINKS.map((item) => (
            <Box
              key={item.label}
              component="a"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                color: 'inherit',
                textDecoration: 'none',
                '&:hover': {
                  color: 'secondary.main'
                }
              }}
            >
              {item.icon}
              <Typography
                variant="body2"
                component="span"
                sx={{ display: { xs: 'none', sm: 'inline' } }}
              >
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant="body2">
            &copy; {currentYear} - React Material Starter
          </Typography>
          <Tooltip title={t('anms.footer.changelog')}>
            <Box
              component="a"
              href="https://github.com/tomastrajan/angular-ngrx-material-starter/blob/master/CHANGELOG.md"
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                color: 'inherit',
                textDecoration: 'none',
                '&:hover': {
                  color: 'secondary.main'
                }
              }}
            >
              <RocketLaunchIcon fontSize="small" />
              <Typography variant="body2" component="span">
                {APP_VERSION}
                {!import.meta.env.PROD ? ' [DEV]' : ''}
              </Typography>
            </Box>
          </Tooltip>
        </Box>
      </Box>

      <NotificationSnackbar />
    </Box>
  );
}
