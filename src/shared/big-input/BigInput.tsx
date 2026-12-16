import { alpha, Box, Card } from '@mui/material';
import {
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode
} from 'react';

export interface BigInputProps {
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  onKeyUp?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onEnter?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onEscape?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  children?: ReactNode;
}

export function BigInput({
  placeholder = '',
  value = '',
  disabled = false,
  ariaLabel,
  className,
  onChange,
  onKeyUp,
  onEnter,
  onEscape,
  onFocus,
  onBlur,
  children
}: BigInputProps) {
  const [hasFocus, setHasFocus] = useState(false);

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setHasFocus(true);
    onFocus?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setHasFocus(false);
    onBlur?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.value, event);
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyUp?.(event);
    if (event.key === 'Enter') {
      onEnter?.(event);
    } else if (event.key === 'Escape') {
      onEscape?.(event);
    }
  };

  const cardClassName = [
    'big-input',
    hasFocus ? 'has-focus' : '',
    className ?? ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Card
      className={cardClassName}
      data-testid="big-input"
      data-focused={String(hasFocus)}
      sx={(theme) => ({
        width: '100%',
        transition: 'all 0.5s',
        display: 'flex',
        alignItems: 'center',
        paddingBlock: '10px',
        paddingInlineStart: '20px',
        paddingInlineEnd: '10px',
        ...(hasFocus
          ? {
              boxShadow: `0 0 15px 2px ${alpha(theme.palette.secondary.main, 0.4)}, 0 0 15px 2px ${alpha(theme.palette.secondary.main, 0.4)}, 0 0 15px 2px ${alpha(theme.palette.secondary.main, 0.4)}`
            }
          : {})
      })}
    >
      <Box
        component="input"
        type="text"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel ?? (placeholder || undefined)}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyUp={handleKeyUp}
        sx={{
          flexGrow: 1,
          border: 0,
          outline: 'none',
          fontSize: '20px',
          minWidth: '100px',
          color: 'text.primary',
          bgcolor: 'background.paper',
          '&::placeholder': {
            color: 'text.secondary',
            opacity: 0.8
          }
        }}
      />
      {children}
    </Card>
  );
}
