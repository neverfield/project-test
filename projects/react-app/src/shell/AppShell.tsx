import {
  faGithub,
  faInstagram,
  faMediumM,
  faTwitter,
  faYoutube
} from '@fortawesome/free-brands-svg-icons';
import {
  faBars,
  faCog,
  faPlayCircle,
  faPowerOff,
  faRocket,
  faUserCircle
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { SelectChangeEvent } from '@mui/material/Select';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useMatches,
  useNavigate
} from 'react-router';

import { isIEorEdgeOrSafari } from '../core/animations/animations';
import {
  authLogin,
  authLogout,
  selectIsAuthenticated
} from '../core/auth/authSlice';
import { env } from '../core/config/env';
import { SUPPORTED_LANGUAGES } from '../core/i18n/rtl';
import { localStorageService } from '../core/local-storage/localStorageService';
import { NotificationSnackbar } from '../core/notifications/NotificationSnackbar';
import { startAutoNightModePoller } from '../core/settings/nightMode';
import {
  SETTINGS_KEY,
  changeAnimationsPageDisabled,
  changeHour,
  changeLanguage,
  selectHour,
  selectSettingsLanguage,
  selectSettingsStickyHeader
} from '../core/settings/settingsSlice';
import { useAppDispatch, useAppSelector } from '../core/store/hooks';
import { useDocumentTitle } from '../core/title/useDocumentTitle';

export interface RouteHandle {
  titleKey?: string;
}

const NAVIGATION = [
  { link: '/about', labelKey: 'anms.menu.about' },
  { link: '/feature-list', labelKey: 'anms.menu.features' },
  { link: '/examples', labelKey: 'anms.menu.examples' }
] as const;

const SIDE_NAVIGATION = [
  ...NAVIGATION,
  { link: '/settings', labelKey: 'anms.menu.settings' }
] as const;

const FOOTER_LINKS = [
  {
    href: 'https://www.github.com/tomastrajan',
    label: 'Github',
    icon: faGithub
  },
  {
    href: 'https://www.medium.com/@tomastrajan',
    label: 'Medium',
    icon: faMediumM
  },
  {
    href: 'https://www.twitter.com/tomastrajan',
    label: 'Twitter',
    icon: faTwitter
  },
  {
    href: 'https://www.youtube.com/channel/UC7XgRHIVoqnh3U5Vmly9ofQ',
    label: 'Youtube',
    icon: faYoutube
  },
  {
    href: 'https://www.instagram.com/tomastrajan',
    label: 'Instagram',
    icon: faInstagram
  },
  {
    href: 'https://www.slides.com/tomastrajan',
    label: 'Slides',
    icon: faPlayCircle
  }
] as const;

function hasPersistedHour(): boolean {
  const persisted = localStorageService.getItem<{ hour?: unknown }>(
    SETTINGS_KEY
  );
  return typeof persisted?.hour === 'number';
}

export function AppShell() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const stickyHeader = useAppSelector(selectSettingsStickyHeader);
  const language = useAppSelector(selectSettingsLanguage);
  const hour = useAppSelector(selectHour);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(
    null
  );

  const matches = useMatches();
  const activeHandle = [...matches]
    .reverse()
    .map((match) => match.handle as RouteHandle | undefined)
    .find((handle) => handle?.titleKey);

  useDocumentTitle(activeHandle?.titleKey);

  useEffect(() => {
    try {
      localStorageService.testLocalStorage();
    } catch (error) {
      console.error(error);
    }

    if (isIEorEdgeOrSafari()) {
      dispatch(changeAnimationsPageDisabled({ pageAnimationsDisabled: true }));
    }
  }, [dispatch]);

  const initialHourRef = useRef(hour);

  useEffect(() => {
    const syncImmediately = !hasPersistedHour();
    return startAutoNightModePoller(
      (nextHour) => {
        dispatch(changeHour({ hour: nextHour }));
      },
      {
        initialHour: initialHourRef.current,
        syncImmediately
      }
    );
  }, [dispatch]);

  const handleLoginClick = () => {
    dispatch(authLogin());
  };

  const handleLogoutClick = () => {
    setUserMenuAnchor(null);
    dispatch(authLogout());
    void navigate('/');
  };

  const handleLanguageChange = (event: SelectChangeEvent<string>) => {
    dispatch(changeLanguage({ language: event.target.value }));
  };

  const year = new Date().getFullYear();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        color: theme.palette.text.primary
      }}
    >
      <AppBar
        position={stickyHeader ? 'fixed' : 'static'}
        elevation={stickyHeader ? 4 : 0}
        color="primary"
        enableColorOnDark
        sx={{
          zIndex: (muiTheme) => muiTheme.zIndex.drawer + 1,
          backgroundImage: 'none'
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <FontAwesomeIcon icon={faBars} size="sm" />
          </IconButton>

          <Box
            component={Link}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              textDecoration: 'none',
              color: 'inherit',
              flexGrow: 1,
              overflow: 'hidden',
              cursor: 'pointer'
            }}
          >
            <Box
              component="img"
              src={env.logo}
              alt={env.logo}
              sx={{ width: 48, height: 48, flexShrink: 0 }}
            />
            <Typography
              variant="h6"
              noWrap
              sx={{ display: { xs: 'none', sm: 'inline', md: 'none' } }}
            >
              {t('anms.title.short')}
            </Typography>
            <Typography
              variant="h6"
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
              gap: 1,
              mr: 1
            }}
          >
            {NAVIGATION.map((item) => {
              const isActive =
                location.pathname === item.link ||
                location.pathname.startsWith(`${item.link}/`);
              return (
                <Button
                  key={item.link}
                  type="button"
                  onClick={() => void navigate(item.link)}
                  color="inherit"
                  className={isActive ? 'nav-button active' : 'nav-button'}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 500,
                    '&.active': {
                      color: theme.palette.secondary.contrastText,
                      backgroundColor: theme.palette.secondary.main
                    }
                  }}
                >
                  {t(item.labelKey)}
                </Button>
              );
            })}
          </Box>

          {!isAuthenticated ? (
            <Button
              variant="outlined"
              color="secondary"
              onClick={handleLoginClick}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                mr: 0.5,
                borderColor: theme.palette.secondary.main
              }}
            >
              {t('anms.menu.login')}
            </Button>
          ) : (
            <>
              <IconButton
                color="inherit"
                aria-label="User menu"
                onClick={(event) => setUserMenuAnchor(event.currentTarget)}
              >
                <FontAwesomeIcon icon={faUserCircle} />
              </IconButton>
              <Menu
                anchorEl={userMenuAnchor}
                open={Boolean(userMenuAnchor)}
                onClose={() => setUserMenuAnchor(null)}
              >
                <MenuItem onClick={handleLogoutClick}>
                  <Box
                    component="span"
                    sx={{ mr: 1.5, display: 'inline-flex' }}
                  >
                    <FontAwesomeIcon icon={faPowerOff} />
                  </Box>
                  <span>{t('anms.menu.logout')}</span>
                </MenuItem>
              </Menu>
            </>
          )}

          <IconButton
            type="button"
            onClick={() => void navigate('/settings')}
            color="inherit"
            aria-label={t('anms.menu.settings')}
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            <FontAwesomeIcon icon={faCog} />
          </IconButton>

          <Tooltip title={t('anms.header.github')} placement="left">
            <IconButton
              component="a"
              href="https://github.com/tomastrajan/angular-ngrx-material-starter"
              target="_blank"
              rel="noopener noreferrer"
              color="inherit"
              aria-label={t('anms.header.github')}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              <FontAwesomeIcon icon={faGithub} />
            </IconButton>
          </Tooltip>

          <Select
            value={language}
            onChange={handleLanguageChange}
            size="small"
            variant="standard"
            disableUnderline
            MenuProps={{ transitionDuration: 0 }}
            inputProps={{
              'aria-label': t('anms.settings.general.placeholder')
            }}
            sx={{
              ml: 1,
              minWidth: 56,
              color: 'inherit',
              fontSize: 14,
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

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { sx: { width: 250 } } }}
      >
        <Box
          sx={{
            height: 64,
            px: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            fontSize: 20,
            fontWeight: 500
          }}
        >
          <Box
            component="img"
            src={env.logo}
            alt={env.logo}
            sx={{ height: 48, width: 48 }}
          />
          <span>{t('anms.title.short')}</span>
        </Box>
        <List sx={{ pt: 0 }}>
          {SIDE_NAVIGATION.map((item) => (
            <ListItemButton
              key={item.link}
              component={NavLink}
              to={item.link}
              onClick={() => setDrawerOpen(false)}
              sx={{
                '&.active': {
                  color: theme.palette.secondary.contrastText,
                  backgroundColor: theme.palette.secondary.main,
                  '&:hover': {
                    backgroundColor: theme.palette.secondary.dark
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
            onClick={() => setDrawerOpen(false)}
          >
            <ListItemText primary="Github" />
          </ListItemButton>
        </List>
      </Drawer>

      <Box
        component="main"
        className="content"
        sx={{
          flex: '1 0 auto',
          mt: stickyHeader ? { xs: '56px', sm: '64px' } : 0,
          overflow: 'hidden'
        }}
      >
        <Outlet />
      </Box>

      <Box
        component="footer"
        className="footer"
        sx={{
          flex: '0 0 auto',
          px: 2,
          py: 2,
          textAlign: 'center',
          color: theme.palette.primary.light,
          backgroundColor: theme.palette.primary.dark
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: { xs: 1.5, md: 3 },
            py: 1.5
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
                gap: 1,
                color: theme.palette.primary.light,
                textDecoration: 'none',
                '&:hover': {
                  color: theme.palette.secondary.main
                }
              }}
            >
              <FontAwesomeIcon icon={item.icon} size="lg" />
              <Box
                component="span"
                sx={{ display: { xs: 'none', md: 'inline' } }}
              >
                {item.label}
              </Box>
            </Box>
          ))}
        </Box>

        <Box
          sx={{
            position: 'relative',
            py: 1,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'center',
            alignItems: 'center',
            gap: 1
          }}
        >
          <Box component="span">
            &#169; <span className="year">{year}</span> - Tomas Trajan
          </Box>
          <Tooltip title={t('anms.footer.changelog')} placement="left">
            <Box
              component="a"
              href="https://github.com/tomastrajan/angular-ngrx-material-starter/blob/master/CHANGELOG.md"
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                position: { sm: 'absolute' },
                right: { sm: 16 },
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                color: theme.palette.primary.light,
                textDecoration: 'none',
                '&:hover': {
                  color: theme.palette.secondary.main
                }
              }}
            >
              <FontAwesomeIcon icon={faRocket} />
              <span>
                {env.version} {!env.production ? `[${env.envName}]` : ''}
              </span>
            </Box>
          </Tooltip>
        </Box>
      </Box>

      <NotificationSnackbar />
    </Box>
  );
}
