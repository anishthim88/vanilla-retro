import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JoinModal from './JoinModal';

test('renders name input and join button', () => {
  render(<JoinModal onJoin={() => {}} />);
  expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /join/i })).toBeInTheDocument();
});

test('join button is disabled when name is empty', () => {
  render(<JoinModal onJoin={() => {}} />);
  expect(screen.getByRole('button', { name: /join/i })).toBeDisabled();
});

test('calls onJoin with trimmed name on submit', async () => {
  const onJoin = vi.fn();
  render(<JoinModal onJoin={onJoin} />);
  await userEvent.type(screen.getByPlaceholderText('Your name'), '  Alice  ');
  await userEvent.click(screen.getByRole('button', { name: /join/i }));
  expect(onJoin).toHaveBeenCalledWith('Alice');
});
