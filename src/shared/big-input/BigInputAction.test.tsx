import AddIcon from '@mui/icons-material/Add';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BigInputAction } from './BigInputAction';

describe('BigInputAction', () => {
  it('renders an enabled button with no icon or label by default', () => {
    render(<BigInputAction />);
    const button = screen.getByRole('button');
    expect(button).toBeEnabled();
    expect(
      screen.queryByTestId('big-input-action-font-icon')
    ).not.toBeInTheDocument();
    expect(button.textContent).toBe('');
  });

  it('disables the button when disabled prop is true', () => {
    const onAction = vi.fn();
    render(<BigInputAction disabled label="delete" onAction={onAction} />);

    const button = screen.getByRole('button', { name: 'delete' });
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('displays font icon when fontSet and fontIcon props are set', () => {
    render(<BigInputAction fontSet="fas" fontIcon="trash" />);
    const icon = screen.getByTestId('big-input-action-font-icon');
    expect(icon).toHaveClass('fas');
    expect(icon).toHaveClass('trash');
  });

  it('displays React SVG icon when icon prop is provided', () => {
    render(
      <BigInputAction
        icon={<AddIcon data-testid="add-svg-icon" />}
        ariaLabel="Add item"
      />
    );
    expect(screen.getByTestId('add-svg-icon')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add item' })
    ).toBeInTheDocument();
  });

  it('displays label text when label prop is provided', () => {
    render(<BigInputAction label="delete" />);
    expect(screen.getByRole('button', { name: 'delete' })).toHaveTextContent(
      'delete'
    );
  });

  it('emits onAction callback when clicked', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<BigInputAction label="save" onAction={onAction} />);

    await user.click(screen.getByRole('button', { name: 'save' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('uses tooltip as fallback aria-label for icon-only buttons', () => {
    render(<BigInputAction icon={<AddIcon />} tooltip="Add new todo" />);
    expect(
      screen.getByRole('button', { name: 'Add new todo' })
    ).toBeInTheDocument();
  });
});
