import BrushIcon from '@mui/icons-material/Brush';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import LanguageIcon from '@mui/icons-material/Language';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import MenuIcon from '@mui/icons-material/Menu';
import WebAssetIcon from '@mui/icons-material/WebAsset';
import {
  Box,
  Container,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Tooltip,
  Typography,
  type SelectChangeEvent
} from '@mui/material';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ROUTE_ANIMATIONS_ELEMENTS } from '../../core/animations/routeAnimations';
import {
  changeAnimationsElements,
  changeAnimationsPage,
  changeAutoNightMode,
  changeLanguage,
  changeStickyHeader,
  changeTheme,
  selectSettings
} from '../../core/settings/settingsSlice';
import {
  isAvailableTheme,
  isSupportedLanguage,
  type Language,
  type ThemeName
} from '../../core/settings/settingsTypes';
import { useAppDispatch, useAppSelector } from '../../core/store/hooks';

const THEME_OPTIONS: ReadonlyArray<{ value: ThemeName; labelKey: string }> = [
  { value: 'DEFAULT-THEME', labelKey: 'anms.settings.themes.blue' },
  { value: 'LIGHT-THEME', labelKey: 'anms.settings.themes.light' },
  { value: 'NATURE-THEME', labelKey: 'anms.settings.themes.nature' },
  { value: 'BLACK-THEME', labelKey: 'anms.settings.themes.dark' }
];

const LANGUAGE_OPTIONS: ReadonlyArray<{ value: Language; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'sk', label: 'Slovenčina' },
  { value: 'fr', label: 'Français' },
  { value: 'es', label: 'Español' },
  { value: 'pt-br', label: 'Português' },
  { value: 'zh-cn', label: '简体中文' },
  { value: 'he', label: 'עברית' },
  { value: 'ar', label: 'اللغة العربية' }
];

const DISABLED_PAGE_ANIMATIONS_TOOLTIP =
  'Sorry, this feature is disabled in IE, EDGE and Safari';

interface SettingRowProps {
  icon: ReactNode;
  children: ReactNode;
}

function SettingRow({ icon, children }: SettingRowProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        minHeight: 56
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          color: 'secondary.main',
          flexShrink: 0
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>{children}</Box>
    </Box>
  );
}

export default function SettingsPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectSettings);

  const handleLanguageChange = (event: SelectChangeEvent) => {
    const next = event.target.value;
    if (isSupportedLanguage(next)) {
      dispatch(changeLanguage(next));
    }
  };

  const handleThemeChange = (event: SelectChangeEvent) => {
    const next = event.target.value;
    if (isAvailableTheme(next)) {
      dispatch(changeTheme(next));
    }
  };

  const pageAnimationsSwitch = (
    <Switch
      disabled={settings.pageAnimationsDisabled}
      checked={settings.pageAnimations}
      onChange={(_event, checked) => {
        dispatch(changeAnimationsPage(checked));
      }}
    />
  );

  return (
    <Container maxWidth="md" data-testid="settings-page">
      <Typography
        variant="h4"
        component="h1"
        sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 3 }}
      >
        {t('anms.settings.title')}
      </Typography>

      <Stack spacing={3}>
        <Paper
          variant="outlined"
          className={ROUTE_ANIMATIONS_ELEMENTS}
          sx={{ p: 3 }}
        >
          <Typography
            variant="h6"
            component="h2"
            sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 2 }}
          >
            {t('anms.settings.general.title')}
          </Typography>
          <Stack spacing={2}>
            <SettingRow icon={<LanguageIcon />}>
              <FormControl fullWidth size="small">
                <InputLabel id="settings-language-label">
                  {t('anms.settings.general.placeholder')}
                </InputLabel>
                <Select
                  labelId="settings-language-label"
                  id="settings-language-select"
                  value={settings.language}
                  label={t('anms.settings.general.placeholder')}
                  onChange={handleLanguageChange}
                >
                  {LANGUAGE_OPTIONS.map((option) => {
                    const translatedName = t(
                      `anms.settings.general.language.${option.value}`,
                      { defaultValue: '' }
                    );
                    const title =
                      translatedName && translatedName !== option.label
                        ? translatedName
                        : undefined;
                    return (
                      <MenuItem
                        key={option.value}
                        value={option.value}
                        title={title}
                      >
                        {option.label}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </SettingRow>

            <SettingRow icon={<MenuIcon />}>
              <FormControlLabel
                sx={{
                  m: 0,
                  width: '100%',
                  justifyContent: 'space-between'
                }}
                labelPlacement="start"
                control={
                  <Switch
                    checked={settings.stickyHeader}
                    onChange={(_event, checked) => {
                      dispatch(changeStickyHeader(checked));
                    }}
                  />
                }
                label={t('anms.settings.themes.sticky-header')}
              />
            </SettingRow>
          </Stack>
        </Paper>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3
          }}
        >
          <Paper
            variant="outlined"
            className={ROUTE_ANIMATIONS_ELEMENTS}
            sx={{ p: 3 }}
          >
            <Typography
              variant="h6"
              component="h2"
              sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 2 }}
            >
              {t('anms.settings.themes.title')}
            </Typography>
            <Stack spacing={2}>
              <SettingRow icon={<BrushIcon />}>
                <FormControl fullWidth size="small">
                  <InputLabel id="settings-theme-label">
                    {t('anms.settings.themes.placeholder')}
                  </InputLabel>
                  <Select
                    labelId="settings-theme-label"
                    id="settings-theme-select"
                    value={settings.theme}
                    label={t('anms.settings.themes.placeholder')}
                    onChange={handleThemeChange}
                  >
                    {THEME_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </SettingRow>

              <SettingRow icon={<LightbulbIcon />}>
                <FormControlLabel
                  sx={{
                    m: 0,
                    width: '100%',
                    justifyContent: 'space-between'
                  }}
                  labelPlacement="start"
                  control={
                    <Switch
                      checked={settings.autoNightMode}
                      onChange={(_event, checked) => {
                        dispatch(changeAutoNightMode(checked));
                      }}
                    />
                  }
                  label={t('anms.settings.themes.night-mode')}
                />
              </SettingRow>
            </Stack>
          </Paper>

          <Paper
            variant="outlined"
            className={ROUTE_ANIMATIONS_ELEMENTS}
            sx={{ p: 3 }}
          >
            <Typography
              variant="h6"
              component="h2"
              sx={{ textTransform: 'uppercase', fontWeight: 500, mb: 2 }}
            >
              {t('anms.settings.animations.title')}
            </Typography>
            <Stack spacing={2}>
              <SettingRow icon={<WebAssetIcon />}>
                <FormControlLabel
                  sx={{
                    m: 0,
                    width: '100%',
                    justifyContent: 'space-between'
                  }}
                  labelPlacement="start"
                  control={
                    settings.pageAnimationsDisabled ? (
                      <Tooltip
                        title={DISABLED_PAGE_ANIMATIONS_TOOLTIP}
                        placement="left"
                        describeChild
                      >
                        <Box component="span" sx={{ display: 'inline-flex' }}>
                          {pageAnimationsSwitch}
                        </Box>
                      </Tooltip>
                    ) : (
                      pageAnimationsSwitch
                    )
                  }
                  label={t('anms.settings.animations.page')}
                />
              </SettingRow>

              <SettingRow icon={<FormatListBulletedIcon />}>
                <FormControlLabel
                  sx={{
                    m: 0,
                    width: '100%',
                    justifyContent: 'space-between'
                  }}
                  labelPlacement="start"
                  control={
                    <Switch
                      checked={settings.elementsAnimations}
                      onChange={(_event, checked) => {
                        dispatch(changeAnimationsElements(checked));
                      }}
                    />
                  }
                  label={t('anms.settings.animations.elements')}
                />
              </SettingRow>
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </Container>
  );
}
