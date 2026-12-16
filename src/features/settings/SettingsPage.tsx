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
  Typography,
  type SelectChangeEvent
} from '@mui/material';
import { useTranslation } from 'react-i18next';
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

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        {t('anms.settings.title')}
      </Typography>

      <Stack spacing={3} sx={{ mt: 3 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            {t('anms.settings.general.title')}
          </Typography>
          <Stack spacing={2.5} sx={{ mt: 2 }}>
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
                {LANGUAGE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControlLabel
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
          </Stack>
        </Paper>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3
          }}
        >
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              {t('anms.settings.themes.title')}
            </Typography>
            <Stack spacing={2.5} sx={{ mt: 2 }}>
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

              <FormControlLabel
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
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              {t('anms.settings.animations.title')}
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    disabled={settings.pageAnimationsDisabled}
                    checked={settings.pageAnimations}
                    onChange={(_event, checked) => {
                      dispatch(changeAnimationsPage(checked));
                    }}
                  />
                }
                label={t('anms.settings.animations.page')}
              />
              <FormControlLabel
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
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </Container>
  );
}
