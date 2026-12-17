import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import { alpha, useTheme } from '@mui/material/styles';
import { useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { isRtlLanguage } from '../core/i18n/rtl';

export interface BigInputProps {
  placeholder: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onEnter?: () => void;
  onEscape?: () => void;
  children?: ReactNode;
}

export function BigInput({
  placeholder,
  value,
  disabled = false,
  onChange,
  onEnter,
  onEscape,
  children
}: BigInputProps) {
  const [hasFocus, setHasFocus] = useState(false);
  const theme = useTheme();
  const { i18n } = useTranslation();
  const isRtl = isRtlLanguage(i18n.language || 'en');

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && onEnter) {
      onEnter();
    } else if (event.key === 'Escape' && onEscape) {
      onEscape();
    }
  };

  const accentGlow = alpha(theme.palette.secondary.main, 0.4);

  return (
    <Paper
      elevation={2}
      className={hasFocus ? 'big-input has-focus' : 'big-input'}
      dir={isRtl ? 'rtl' : 'ltr'}
      sx={{
        width: '100%',
        transition: 'all 0.5s',
        display: 'flex',
        alignItems: 'center',
        padding: '10px 10px 10px 20px',
        backgroundColor: theme.palette.background.paper,
        boxShadow: hasFocus
          ? `0 0 15px 2px ${accentGlow}, 0 0 15px 2px ${accentGlow}, 0 0 15px 2px ${accentGlow}`
          : undefined
      }}
    >
      <Box
        component="input"
        type="text"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setHasFocus(true)}
        onBlur={() => setHasFocus(false)}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        sx={{
          flexGrow: 1,
          border: 0,
          outline: 'none',
          fontSize: '20px',
          minWidth: '100px',
          color: theme.palette.text.primary,
          backgroundColor: theme.palette.background.paper,
          textAlign: isRtl ? 'right' : 'left'
        }}
      />
      {children}
    </Paper>
  );
}
