import {
  Box,
  Button,
  Tooltip,
  type ButtonProps,
  type TooltipProps
} from '@mui/material';
import type { ReactNode } from 'react';

export interface BigInputActionProps {
  disabled?: boolean;
  icon?: ReactNode;
  fontSet?: string;
  fontIcon?: string;
  label?: string;
  color?: ButtonProps['color'];
  ariaLabel?: string;
  tooltip?: string;
  tooltipPlacement?: TooltipProps['placement'];
  onAction?: () => void;
}

export function BigInputAction({
  disabled = false,
  icon,
  fontSet = '',
  fontIcon = '',
  label = '',
  color = 'primary',
  ariaLabel,
  tooltip,
  tooltipPlacement = 'top',
  onAction
}: BigInputActionProps) {
  const showFontIcon = !icon && Boolean(fontSet && fontIcon);
  const resolvedAriaLabel = ariaLabel ?? (!label ? tooltip : undefined);

  const button = (
    <Button
      variant="contained"
      color={color}
      disabled={disabled}
      aria-label={resolvedAriaLabel}
      onClick={() => {
        onAction?.();
      }}
      sx={{
        padding: label ? '6px 12px' : 0,
        minWidth: '36px',
        height: '36px',
        marginInlineStart: '10px',
        gap: icon && label ? 0.75 : 0,
        '& .MuiSvgIcon-root': {
          fontSize: '18px'
        }
      }}
    >
      {icon ?? null}
      {showFontIcon ? (
        <Box
          component="span"
          data-testid="big-input-action-font-icon"
          className={`${fontSet} ${fontIcon}`}
          aria-hidden="true"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px'
          }}
        />
      ) : null}
      {label ? <span>{label}</span> : null}
    </Button>
  );

  if (tooltip) {
    return (
      <Tooltip title={tooltip} placement={tooltipPlacement}>
        <Box component="span" sx={{ display: 'inline-flex' }}>
          {button}
        </Box>
      </Tooltip>
    );
  }

  return button;
}
