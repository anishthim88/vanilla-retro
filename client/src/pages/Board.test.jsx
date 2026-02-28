import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Board from './Board';

vi.mock('../socket', () => ({
  default: {
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  },
}));

const mockSession = { id: 'sess-1', title: 'Sprint 10', created_at: '' };
const mockCards = [
  { id: 'c1', content: 'Too many bugs', author: 'Alice', column: 'mad', session_id: 'sess-1', created_at: '' },
];

function renderBoard(sessionId = 'sess-1') {
  return render(
    <MemoryRouter initialEntries={[`/board/${sessionId}`]}>
      <Routes>
        <Route path="/board/:id" element={<Board />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({
    json: vi.fn().mockResolvedValue({ session: mockSession, cards: mockCards }),
  });
  sessionStorage.setItem('retro_name', 'Alice');
});

afterEach(() => {
  sessionStorage.clear();
});

test('shows loading state initially', () => {
  renderBoard();
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
});

test('renders session title and columns after load', async () => {
  renderBoard();
  await waitFor(() => expect(screen.getByText('Sprint 10')).toBeInTheDocument());
  expect(screen.getByRole('heading', { name: /Mad/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Sad/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Glad/i })).toBeInTheDocument();
});

test('renders cards from API response', async () => {
  renderBoard();
  await waitFor(() => expect(screen.getByText('Too many bugs')).toBeInTheDocument());
});

test('shows "Retro not found" for unknown session', async () => {
  global.fetch = vi.fn().mockResolvedValue({
    json: vi.fn().mockResolvedValue({ error: 'Session not found' }),
  });
  renderBoard('bad-id');
  await waitFor(() => expect(screen.getByText(/retro not found/i)).toBeInTheDocument());
});

test('shows JoinModal when no name in sessionStorage', async () => {
  sessionStorage.clear();
  renderBoard();
  await waitFor(() => expect(screen.getByText('Sprint 10')).toBeInTheDocument());
  expect(screen.getByText(/what.s your name/i)).toBeInTheDocument();
});

test('renders Wrap up retro button after board loads', async () => {
  renderBoard();
  await waitFor(() => expect(screen.getByText('Sprint 10')).toBeInTheDocument());
  expect(screen.getByRole('button', { name: /wrap up retro/i })).toBeInTheDocument();
});
