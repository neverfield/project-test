import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import type { TooltipProps } from '@mui/material/Tooltip';

export interface BigInputActionProps {
  faIcon?: IconDefinition;
  label?: string;
  color?: 'primary' | 'secondary' | 'error' | 'inherit';
  disabled?: boolean;
  tooltip?: string;
  tooltipPlacement?: TooltipProps['placement'];
  ariaLabel?: string;
  onAction: () => void;
}

export function BigInputAction({
  faIcon,
  label,
  color = 'primary',
  disabled = false,
  tooltip,
  tooltipPlacement = 'top',
  ariaLabel,
  onAction
}: BigInputActionProps) {
  const button = (
    <Button
      type="button"
      variant="contained"
      color={color}
      disabled={disabled}
      aria-label={ariaLabel ?? tooltip ?? label}
      onClick={onAction}
      sx={{
        padding: label ? '6px 12px' : 0,
        minWidth: '36px',
        height: '36px',
        marginLeft: '10px',
        gap: label && faIcon ? 1 : 0
      }}
    >
      {faIcon ? <FontAwesomeIcon icon={faIcon} /> : null}
      {label ? <span>{label}</span> : null}
    </Button>
  );

  if (!tooltip) {
    return button;
  }

  return (
    <Tooltip title={tooltip} placement={tooltipPlacement}>
      <span>{button}</span>
    </Tooltip>
  );
}
