import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AnalysisPanel from './AnalysisPanel';

test('shows shimmer and loading text in loading state', () => {
  render(<AnalysisPanel state="loading" text="" onClose={() => {}} />);
  expect(screen.getByText(/analysing your retro/i)).toBeInTheDocument();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('shows streamed text with cursor in streaming state', () => {
  render(<AnalysisPanel state="streaming" text="THEMES\nToo many meetings." onClose={() => {}} />);
  expect(screen.getByText(/too many meetings/i)).toBeInTheDocument();
  expect(screen.getByText('▌')).toBeInTheDocument();
});

test('shows text without cursor and action buttons in done state', () => {
  render(<AnalysisPanel state="done" text="Summary text." onClose={() => {}} />);
  expect(screen.getByText('Summary text.')).toBeInTheDocument();
  expect(screen.queryByText('▌')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /copy summary/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /back to board/i })).toBeInTheDocument();
});

test('calls onClose when Back to board is clicked', async () => {
  const onClose = vi.fn();
  render(<AnalysisPanel state="done" text="Summary." onClose={onClose} />);
  await userEvent.click(screen.getByRole('button', { name: /back to board/i }));
  expect(onClose).toHaveBeenCalledOnce();
});

test('copy button writes text to clipboard', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { clipboard: { writeText } });
  render(<AnalysisPanel state="done" text="Summary to copy." onClose={() => {}} />);
  await userEvent.click(screen.getByRole('button', { name: /copy summary/i }));
  expect(writeText).toHaveBeenCalledWith('Summary to copy.');
});

test('clicking overlay in done state calls onClose', async () => {
  const onClose = vi.fn();
  render(<AnalysisPanel state="done" text="Done." onClose={onClose} />);
  // The overlay is the element with role="button" and aria-label="Close analysis panel"
  await userEvent.click(screen.getByRole('button', { name: /close analysis panel/i }));
  expect(onClose).toHaveBeenCalledOnce();
});

test('shows error message and dismiss button in error state', () => {
  render(<AnalysisPanel state="error" text="" onClose={() => {}} />);
  expect(screen.getByText(/analysis failed/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument();
});

test('overlay does not dismiss panel during streaming state', () => {
  const onClose = vi.fn();
  const { container } = render(<AnalysisPanel state="streaming" text="Streaming..." onClose={onClose} />);
  // In streaming state, the overlay div has no role, so it won't be keyboard-accessible
  // Verify no close button exists on the backdrop
  expect(screen.queryByRole('button', { name: /close analysis panel/i })).not.toBeInTheDocument();
});
