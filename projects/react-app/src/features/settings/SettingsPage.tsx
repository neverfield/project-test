import {
  faBars,
  faLanguage,
  faLightbulb,
  faPaintBrush,
  faStream,
  faWindowMaximize
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { SelectChangeEvent } from '@mui/material/Select';
import Switch from '@mui/material/Switch';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { ROUTE_ANIMATIONS_ELEMENTS } from '../../core/animations/animations';
import { RtlBox } from '../../core/i18n/RtlBox';
import { LANGUAGE_OPTIONS } from '../../core/i18n/rtl';
import {
  THEME_OPTIONS,
  changeAnimationsElements,
  changeAnimationsPage,
  changeAutoNightMode,
  changeLanguage,
  changeStickyHeader,
  changeTheme,
  selectSettings
} from '../../core/settings/settingsSlice';
import { useAppDispatch, useAppSelector } from '../../core/store/hooks';

export function SettingsPage() {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectSettings);
  const { t } = useTranslation();

  const handleLanguageChange = (event: SelectChangeEvent<string>) => {
    dispatch(changeLanguage({ language: event.target.value }));
  };

  const handleThemeChange = (event: SelectChangeEvent<string>) => {
    dispatch(changeTheme({ theme: event.target.value }));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <RtlBox sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: 400, textTransform: 'uppercase' }}
        >
          {t('anms.settings.title')}
        </Typography>
      </RtlBox>

      <RtlBox sx={{ mb: 4 }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
            <Typography
              variant="h6"
              component="h2"
              sx={{ mb: 2, textTransform: 'uppercase', fontWeight: 400 }}
            >
              {t('anms.settings.general.title')}
            </Typography>

            <Box
              className="icon-form-field"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2.5
              }}
            >
              <Box
                sx={{
                  color: 'secondary.main',
                  width: 28,
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <FontAwesomeIcon icon={faLanguage} size="lg" />
              </Box>
              <FormControl variant="standard" sx={{ minWidth: 220, flex: 1 }}>
                <InputLabel id="settings-language-label">
                  {t('anms.settings.general.placeholder')}
                </InputLabel>
                <Select
                  labelId="settings-language-label"
                  id="settings-language-select"
                  value={settings.language}
                  onChange={handleLanguageChange}
                  name="language"
                  MenuProps={{ transitionDuration: 0 }}
                >
                  {LANGUAGE_OPTIONS.map((lang) => {
                    const translatedTitle = t(
                      `anms.settings.general.language.${lang.value}`,
                      { defaultValue: lang.label }
                    );
                    return (
                      <MenuItem
                        key={lang.value}
                        value={lang.value}
                        title={
                          translatedTitle !== lang.label
                            ? translatedTitle
                            : undefined
                        }
                      >
                        {lang.label}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Box>

            <Box
              className="icon-form-field"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2
              }}
            >
              <Box
                sx={{
                  color: 'secondary.main',
                  width: 28,
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <FontAwesomeIcon icon={faBars} size="lg" />
              </Box>
              <Typography sx={{ flexGrow: 1 }}>
                {t('anms.settings.themes.sticky-header')}
              </Typography>
              <Switch
                checked={settings.stickyHeader}
                onChange={(_event, checked) =>
                  dispatch(changeStickyHeader({ stickyHeader: checked }))
                }
                slotProps={{
                  input: {
                    'aria-label': t('anms.settings.themes.sticky-header')
                  }
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </RtlBox>

      <RtlBox>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
            <Typography
              variant="h6"
              component="h2"
              sx={{ mb: 2, textTransform: 'uppercase', fontWeight: 400 }}
            >
              {t('anms.settings.themes.title')}
            </Typography>

            <Box
              className="icon-form-field"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2.5
              }}
            >
              <Box
                sx={{
                  color: 'secondary.main',
                  width: 28,
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <FontAwesomeIcon icon={faPaintBrush} size="lg" />
              </Box>
              <FormControl variant="standard" sx={{ minWidth: 220, flex: 1 }}>
                <InputLabel id="settings-theme-label">
                  {t('anms.settings.themes.placeholder')}
                </InputLabel>
                <Select
                  labelId="settings-theme-label"
                  id="settings-theme-select"
                  value={settings.theme}
                  onChange={handleThemeChange}
                  name="themes"
                  MenuProps={{ transitionDuration: 0 }}
                >
                  {THEME_OPTIONS.map((themeOption) => (
                    <MenuItem key={themeOption.value} value={themeOption.value}>
                      {t(themeOption.labelKey)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box
              className="icon-form-field"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2
              }}
            >
              <Box
                sx={{
                  color: 'secondary.main',
                  width: 28,
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <FontAwesomeIcon icon={faLightbulb} size="lg" />
              </Box>
              <Typography sx={{ flexGrow: 1 }}>
                {t('anms.settings.themes.night-mode')}
              </Typography>
              <Switch
                checked={settings.autoNightMode}
                onChange={(_event, checked) =>
                  dispatch(changeAutoNightMode({ autoNightMode: checked }))
                }
                slotProps={{
                  input: {
                    'aria-label': t('anms.settings.themes.night-mode')
                  }
                }}
              />
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }} className={ROUTE_ANIMATIONS_ELEMENTS}>
            <Typography
              variant="h6"
              component="h2"
              sx={{ mb: 2, textTransform: 'uppercase', fontWeight: 400 }}
            >
              {t('anms.settings.animations.title')}
            </Typography>

            <Box
              className="icon-form-field"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2
              }}
            >
              <Box
                sx={{
                  color: 'secondary.main',
                  width: 28,
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <FontAwesomeIcon icon={faWindowMaximize} size="lg" />
              </Box>
              <Typography sx={{ flexGrow: 1 }}>
                {t('anms.settings.animations.page')}
              </Typography>
              {settings.pageAnimationsDisabled ? (
                <Tooltip
                  title="Sorry, this feature is disabled in IE, EDGE and Safari"
                  placement="left"
                >
                  <span>
                    <Switch
                      disabled
                      checked={false}
                      slotProps={{
                        input: {
                          'aria-label': t('anms.settings.animations.page')
                        }
                      }}
                    />
                  </span>
                </Tooltip>
              ) : (
                <Switch
                  checked={settings.pageAnimations}
                  onChange={(_event, checked) =>
                    dispatch(changeAnimationsPage({ pageAnimations: checked }))
                  }
                  slotProps={{
                    input: {
                      'aria-label': t('anms.settings.animations.page')
                    }
                  }}
                />
              )}
            </Box>

            <Box
              className="icon-form-field"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2
              }}
            >
              <Box
                sx={{
                  color: 'secondary.main',
                  width: 28,
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <FontAwesomeIcon icon={faStream} size="lg" />
              </Box>
              <Typography sx={{ flexGrow: 1 }}>
                {t('anms.settings.animations.elements')}
              </Typography>
              <Switch
                checked={settings.elementsAnimations}
                onChange={(_event, checked) =>
                  dispatch(
                    changeAnimationsElements({ elementsAnimations: checked })
                  )
                }
                slotProps={{
                  input: {
                    'aria-label': t('anms.settings.animations.elements')
                  }
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </RtlBox>
    </Container>
  );
}
