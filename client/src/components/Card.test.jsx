import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Card from './Card';

const card = { id: '1', content: 'Too many meetings', author: 'Alice', column: 'mad', session_id: 's1', created_at: '' };

test('renders content and author', () => {
  render(<Card card={card} isOwn={false} onDelete={() => {}} />);
  expect(screen.getByText('Too many meetings')).toBeInTheDocument();
  expect(screen.getByText('Alice')).toBeInTheDocument();
});

test('does not show delete button when isOwn is false', () => {
  render(<Card card={card} isOwn={false} onDelete={() => {}} />);
  expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
});

test('shows delete button when isOwn is true and calls onDelete', async () => {
  const onDelete = vi.fn();
  render(<Card card={card} isOwn={true} onDelete={onDelete} />);
  await userEvent.click(screen.getByRole('button', { name: /delete/i }));
  expect(onDelete).toHaveBeenCalledOnce();
});

test('renders owner tag when card has owner', () => {
  const cardWithOwner = { ...card, owner: 'Bob' };
  render(<Card card={cardWithOwner} isOwn={false} onDelete={() => {}} />);
  expect(screen.getByText('Bob')).toHaveClass('owner-tag');
});
