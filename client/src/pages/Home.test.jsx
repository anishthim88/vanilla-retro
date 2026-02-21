import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Home from './Home';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({
    json: vi.fn().mockResolvedValue({ id: 'abc-123', title: 'Test' }),
  });
  mockNavigate.mockClear();
});

test('renders title input and create button', () => {
  render(<MemoryRouter><Home /></MemoryRouter>);
  expect(screen.getByPlaceholderText(/retro title/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /start a retro/i })).toBeInTheDocument();
});

test('posts to API and navigates to board on submit', async () => {
  render(<MemoryRouter><Home /></MemoryRouter>);
  await userEvent.click(screen.getByRole('button', { name: /start a retro/i }));
  await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/board/abc-123'));
});

test('includes title in request when provided', async () => {
  render(<MemoryRouter><Home /></MemoryRouter>);
  await userEvent.type(screen.getByPlaceholderText(/retro title/i), 'Sprint 10');
  await userEvent.click(screen.getByRole('button', { name: /start a retro/i }));
  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(
    '/api/sessions',
    expect.objectContaining({ body: JSON.stringify({ title: 'Sprint 10' }) })
  ));
});
