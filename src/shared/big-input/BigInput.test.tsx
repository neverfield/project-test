import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BigInput } from './BigInput';
import { BigInputAction } from './BigInputAction';

describe('BigInput', () => {
  it('renders expected placeholder', () => {
    render(<BigInput placeholder="I am going to do..." />);
    const input = screen.getByPlaceholderText('I am going to do...');
    expect(input).toBeInTheDocument();
  });

  it('supports controlled updatable value and onChange callback', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    const { rerender } = render(
      <BigInput
        placeholder="New todo"
        value=""
        onChange={(nextValue) => {
          handleChange(nextValue);
        }}
      />
    );

    const input = screen.getByPlaceholderText<HTMLInputElement>('New todo');
    expect(input.value).toBe('');

    await user.type(input, 'a');
    expect(handleChange).toHaveBeenCalledWith('a');

    rerender(<BigInput placeholder="New todo" value="abcde" />);
    expect(input.value).toBe('abcde');
  });

  it('disables the input when disabled prop is true', () => {
    render(<BigInput placeholder="Disabled input" disabled />);
    expect(screen.getByPlaceholderText('Disabled input')).toBeDisabled();
  });

  it('responds to keyup, Enter, and Escape events', () => {
    const onKeyUp = vi.fn();
    const onEnter = vi.fn();
    const onEscape = vi.fn();

    render(
      <BigInput
        placeholder="Type here"
        onKeyUp={onKeyUp}
        onEnter={onEnter}
        onEscape={onEscape}
      />
    );

    const input = screen.getByPlaceholderText('Type here');

    fireEvent.keyUp(input, { key: 'a' });
    expect(onKeyUp).toHaveBeenCalledTimes(1);
    expect(onEnter).not.toHaveBeenCalled();
    expect(onEscape).not.toHaveBeenCalled();

    fireEvent.keyUp(input, { key: 'Enter' });
    expect(onKeyUp).toHaveBeenCalledTimes(2);
    expect(onEnter).toHaveBeenCalledTimes(1);

    fireEvent.keyUp(input, { key: 'Escape' });
    expect(onKeyUp).toHaveBeenCalledTimes(3);
    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it('toggles focus class and data attribute on focus and blur', () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();

    render(
      <BigInput placeholder="Focus me" onFocus={onFocus} onBlur={onBlur} />
    );

    const card = screen.getByTestId('big-input');
    const input = screen.getByPlaceholderText('Focus me');

    expect(card).toHaveAttribute('data-focused', 'false');
    expect(card).not.toHaveClass('has-focus');

    fireEvent.focus(input);
    expect(card).toHaveAttribute('data-focused', 'true');
    expect(card).toHaveClass('has-focus');
    expect(onFocus).toHaveBeenCalledTimes(1);

    fireEvent.blur(input);
    expect(card).toHaveAttribute('data-focused', 'false');
    expect(card).not.toHaveClass('has-focus');
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('renders projected BigInputAction children inside the card', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();

    render(
      <BigInput placeholder="Todo">
        <BigInputAction label="Add" onAction={onAdd} />
      </BigInput>
    );

    const addButton = screen.getByRole('button', { name: 'Add' });
    expect(screen.getByTestId('big-input')).toContainElement(addButton);

    await user.click(addButton);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});
