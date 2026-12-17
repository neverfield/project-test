import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { RtlBox } from '../../../core/i18n/RtlBox';

export function ThemingChild() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <RtlBox
      sx={{
        border: `3px solid ${theme.palette.error.main}`,
        p: 2.5,
        mt: 2.5,
        '& > h1': {
          color: theme.palette.text.primary,
          fontSize: '1.35rem',
          fontWeight: 400,
          mt: 0,
          mb: 1.5
        },
        '& > h2': {
          color: theme.palette.error.main,
          fontSize: '1.15rem',
          fontWeight: 400,
          m: 0
        }
      }}
    >
      <h1>
        {t('anms.examples.theming.child.title')}
        <br />
        {t('anms.examples.theming.child.subtitle')}
      </h1>
      <h2>{t('anms.examples.theming.child.description')}</h2>
    </RtlBox>
  );
}
