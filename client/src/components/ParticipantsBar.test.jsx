import { render, screen } from '@testing-library/react';
import ParticipantsBar from './ParticipantsBar';

test('renders nothing when participants list is empty', () => {
  const { container } = render(<ParticipantsBar participants={[]} />);
  expect(container.firstChild).toBeNull();
});

test('renders all participant names', () => {
  render(<ParticipantsBar participants={['Alice', 'Bob']} />);
  expect(screen.getByText('Alice')).toBeInTheDocument();
  expect(screen.getByText('Bob')).toBeInTheDocument();
});
