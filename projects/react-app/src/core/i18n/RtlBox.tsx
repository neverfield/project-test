import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { BoxProps } from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

import { isRtlLanguage } from './rtl';

export interface RtlBoxProps extends BoxProps {
  children: ReactNode;
}

export function RtlBox({ children, sx, ...rest }: RtlBoxProps) {
  const { i18n } = useTranslation();
  const isRtl = isRtlLanguage(i18n.language || 'en');
  const direction = isRtl ? 'rtl' : 'ltr';
  const textAlign = isRtl ? 'right' : 'left';

  return (
    <Box dir={direction} style={{ direction, textAlign }} sx={sx} {...rest}>
      {children}
    </Box>
  );
}
