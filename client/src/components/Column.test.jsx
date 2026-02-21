import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Column from './Column';

const cards = [
  { id: '1', content: 'Too many meetings', author: 'Alice', column: 'mad', session_id: 's1', created_at: '' },
  { id: '2', content: 'Scope creep', author: 'Bob', column: 'mad', session_id: 's1', created_at: '' },
];

test('renders column heading with card count', () => {
  render(<Column name="mad" cards={cards} currentUser="Alice" onAddCard={() => {}} onDeleteCard={() => {}} />);
  expect(screen.getByRole('heading', { name: /Mad/ })).toBeInTheDocument();
  expect(screen.getByText('2')).toBeInTheDocument();
});

test('renders all cards', () => {
  render(<Column name="mad" cards={cards} currentUser="Alice" onAddCard={() => {}} onDeleteCard={() => {}} />);
  expect(screen.getByText('Too many meetings')).toBeInTheDocument();
  expect(screen.getByText('Scope creep')).toBeInTheDocument();
});

test('shows add form on button click', async () => {
  render(<Column name="mad" cards={[]} currentUser="Alice" onAddCard={() => {}} onDeleteCard={() => {}} />);
  await userEvent.click(screen.getByRole('button', { name: /add card/i }));
  expect(screen.getByPlaceholderText(/what's on your mind/i)).toBeInTheDocument();
});

test('calls onAddCard with content and hides form', async () => {
  const onAddCard = vi.fn();
  render(<Column name="mad" cards={[]} currentUser="Alice" onAddCard={onAddCard} onDeleteCard={() => {}} />);
  await userEvent.click(screen.getByRole('button', { name: /add card/i }));
  await userEvent.type(screen.getByPlaceholderText(/what's on your mind/i), 'My feedback');
  await userEvent.click(screen.getByRole('button', { name: /^add$/i }));
  expect(onAddCard).toHaveBeenCalledWith('My feedback');
  expect(screen.queryByPlaceholderText(/what's on your mind/i)).not.toBeInTheDocument();
});
