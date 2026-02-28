import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Board from './Board';
import socket from '../socket';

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
  socket.on.mockClear();
  socket.off.mockClear();
  socket.emit.mockClear();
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

test('shows AnalysisPanel in streaming state when analysis_token socket event fires', async () => {
  renderBoard();
  await waitFor(() => screen.getByText('Sprint 10'));

  // Find the registered analysis_token handler
  const tokenHandlerCall = socket.on.mock.calls.find(([event]) => event === 'analysis_token');
  expect(tokenHandlerCall).toBeDefined();
  const tokenHandler = tokenHandlerCall[1];

  await act(async () => tokenHandler({ text: 'Themes:\n' }));

  expect(screen.getByText(/Themes/i)).toBeInTheDocument();
});

test('shows done state with action buttons when analysis_done socket event fires', async () => {
  renderBoard();
  await waitFor(() => screen.getByText('Sprint 10'));

  // First trigger streaming
  const tokenHandlerCall = socket.on.mock.calls.find(([event]) => event === 'analysis_token');
  const tokenHandler = tokenHandlerCall[1];
  await act(async () => tokenHandler({ text: 'Some analysis text.' }));

  // Then trigger done
  const doneHandlerCall = socket.on.mock.calls.find(([event]) => event === 'analysis_done');
  const doneHandler = doneHandlerCall[1];
  await act(async () => doneHandler());

  expect(screen.getByRole('button', { name: /copy summary/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /back to board/i })).toBeInTheDocument();
});

test('resets to idle state when analysis_error socket event fires', async () => {
  renderBoard();
  await waitFor(() => screen.getByText('Sprint 10'));

  // First trigger streaming
  const tokenHandlerCall = socket.on.mock.calls.find(([event]) => event === 'analysis_token');
  const tokenHandler = tokenHandlerCall[1];
  await act(async () => tokenHandler({ text: 'Some text.' }));

  // Then trigger error
  const errorHandlerCall = socket.on.mock.calls.find(([event]) => event === 'analysis_error');
  const errorHandler = errorHandlerCall[1];
  await act(async () => errorHandler());

  // Panel should show error message
  await waitFor(() => expect(screen.getByText(/analysis failed/i)).toBeInTheDocument());

  // Clicking dismiss should reset to idle (button re-enabled)
  await userEvent.click(screen.getByRole('button', { name: /dismiss/i }));
  await waitFor(() => expect(screen.queryByText(/analysis failed/i)).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: /wrap up retro/i })).not.toBeDisabled();
});

test('resets to idle state when wrap up POST fails', async () => {
  // Override the global fetch to simulate a failure
  const originalFetch = global.fetch;
  global.fetch = vi.fn().mockImplementation((url) => {
    if (url.includes('/analyse')) return Promise.reject(new Error('Network error'));
    return originalFetch(url);
  });

  renderBoard();
  await waitFor(() => screen.getByText('Sprint 10'));

  const wrapUpButton = screen.getByRole('button', { name: /wrap up retro/i });
  await userEvent.click(wrapUpButton);

  // After fetch rejects, analysisState should return to idle (button re-enabled)
  await waitFor(() => expect(screen.getByRole('button', { name: /wrap up retro/i })).not.toBeDisabled());

  global.fetch = originalFetch;
});
