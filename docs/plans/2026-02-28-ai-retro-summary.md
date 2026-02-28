# AI Retro Summary Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a "Wrap up retro" button that streams a Groq-powered analysis (themes, what's working, summary) live to every participant in the room via Socket.IO.

**Architecture:** A new `POST /api/sessions/:id/analyse` Express route fetches the session's cards, sends them to Groq (`llama-3.3-70b-versatile`) with streaming enabled, and broadcasts each token to all connected clients via `io.to(sessionId).emit('analysis_token', { text })`. The client accumulates tokens in state and renders them live in an overlay panel. No DB changes required.

**Tech Stack:** `groq-sdk` (server), existing Socket.IO infrastructure, React state + existing Tailwind design tokens

---

### Task 1: Install Groq SDK and update env config

**Files:**
- Modify: `server/package.json` (add dep)
- Modify: `.env.example`

**No tests for this task** — pure dependency install.

---

**Step 1: Install the Groq SDK**

```bash
cd /Users/anishtim/workspace/server && npm install groq-sdk
```

Expected: package installed, no errors.

**Step 2: Add GROQ_API_KEY to `.env.example`**

Append to `/Users/anishtim/workspace/.env.example`:

```
# Groq API key for AI retro summary (get from https://console.groq.com)
GROQ_API_KEY=your_key_here
```

**Step 3: Commit**

```bash
git -C /Users/anishtim/workspace add server/package.json server/package-lock.json .env.example
git -C /Users/anishtim/workspace commit -m "build: install groq-sdk for AI retro summary"
```

---

### Task 2: Create the analyse route + server test

**Files:**
- Create: `server/routes/analyse.js`
- Create: `server/tests/analyse.test.js`
- Modify: `server/index.js` (register the new route)

**Context:** The route needs both `db` and `io`. Since `io` is created in `server/index.js` (after `app`), the route is registered in `index.js` — not `app.js`. The existing sessions router pattern (`createSessionsRouter(db)`) is mirrored: `createAnalyseRouter(db, io)`.

The Groq streaming API works like this:
```js
const stream = await client.chat.completions.create({
  model: 'llama-3.3-70b-versatile',
  messages: [{ role: 'user', content: prompt }],
  stream: true,
  max_tokens: 1024,
});
for await (const chunk of stream) {
  const text = chunk.choices[0]?.delta?.content || '';
  if (text) io.to(sessionId).emit('analysis_token', { text });
}
io.to(sessionId).emit('analysis_done');
```

---

**Step 1: Write the failing test at `server/tests/analyse.test.js`**

```js
jest.mock('groq-sdk');
const Groq = require('groq-sdk');
const request = require('supertest');
const createApp = require('../app');
const createDb = require('../db');
const createAnalyseRouter = require('../routes/analyse');

function makeMockIo() {
  const roomEmit = jest.fn();
  return { to: jest.fn(() => ({ emit: roomEmit })), roomEmit };
}

let app, db, io;

beforeEach(() => {
  // Mock Groq to return an async iterable stream with two chunks
  const mockStream = {
    [Symbol.asyncIterator]: async function* () {
      yield { choices: [{ delta: { content: 'Theme 1\n' } }] };
      yield { choices: [{ delta: { content: 'Summary here.' } }] };
    },
  };
  Groq.mockImplementation(() => ({
    chat: { completions: { create: jest.fn().mockResolvedValue(mockStream) } },
  }));

  db = createDb(':memory:');
  io = makeMockIo();
  app = createApp(':memory:');
  // Override app.db with our test db
  app.db = db;
  app.use('/api', createAnalyseRouter(db, io));
});

test('POST /api/sessions/:id/analyse streams tokens and emits analysis_done', async () => {
  const { id: sessionId } = db.createSession('Test Sprint');
  db.createCard({ sessionId, column: 'mad', author: 'Alice', content: 'Too many bugs' });
  db.createCard({ sessionId, column: 'glad', author: 'Alice', content: 'Good PR reviews' });

  const res = await request(app)
    .post(`/api/sessions/${sessionId}/analyse`)
    .expect(200);

  expect(res.body).toEqual({ ok: true });
  expect(io.to).toHaveBeenCalledWith(sessionId);
  expect(io.roomEmit).toHaveBeenCalledWith('analysis_token', { text: 'Theme 1\n' });
  expect(io.roomEmit).toHaveBeenCalledWith('analysis_token', { text: 'Summary here.' });
  expect(io.roomEmit).toHaveBeenCalledWith('analysis_done');
});

test('POST /api/sessions/:id/analyse returns 404 for unknown session', async () => {
  await request(app)
    .post('/api/sessions/nonexistent/analyse')
    .expect(404);
});
```

**Step 2: Run test to verify it fails**

```bash
cd /Users/anishtim/workspace/server && npx jest tests/analyse.test.js --no-coverage 2>&1 | tail -15
```

Expected: FAIL — `Cannot find module '../routes/analyse'`

**Step 3: Create `server/routes/analyse.js`**

```js
const express = require('express');
const Groq = require('groq-sdk');

function buildPrompt(cards) {
  const group = (col) =>
    cards
      .filter((c) => c.column === col)
      .map((c) => `- "${c.content}"`)
      .join('\n') || '(none)';

  const actionCards = cards.filter((c) => c.column === 'action');
  const actionLines =
    actionCards
      .map((c) => `- "${c.content}"${c.owner ? ` (owner: ${c.owner})` : ''}`)
      .join('\n') || '(none)';

  return `You are a skilled agile coach summarising a team retrospective.

Here are the cards from this sprint's retro:

MAD (frustrations):
${group('mad')}

SAD (disappointments):
${group('sad')}

GLAD (what went well):
${group('glad')}

ACTION ITEMS already identified:
${actionLines}

Please provide:
1. THEMES: Identify 3-5 recurring themes from the Mad and Sad cards. Give each theme a short name and one sentence explaining it.
2. WHAT'S WORKING: A brief note on the positive signals from Glad.
3. SUMMARY: A 3-4 sentence paragraph a team can paste into their sprint notes.

Be specific and grounded in the actual cards. Do not invent issues not mentioned.`;
}

function createAnalyseRouter(db, io) {
  const router = express.Router();

  router.post('/sessions/:id/analyse', async (req, res) => {
    const session = db.getSession(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const cards = db.getCards(req.params.id);
    const sessionId = req.params.id;

    res.json({ ok: true });

    const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
    try {
      const stream = await client.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: buildPrompt(cards) }],
        stream: true,
        max_tokens: 1024,
      });

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) io.to(sessionId).emit('analysis_token', { text });
      }

      io.to(sessionId).emit('analysis_done');
    } catch (_err) {
      io.to(sessionId).emit('analysis_error', { message: 'Analysis failed. Please try again.' });
    }
  });

  return router;
}

module.exports = createAnalyseRouter;
```

**Step 4: Run the test to verify it passes**

```bash
cd /Users/anishtim/workspace/server && npx jest tests/analyse.test.js --no-coverage 2>&1 | tail -10
```

Expected: 2/2 pass.

**Step 5: Register the route in `server/index.js`**

Add these two lines after `const io = new Server(...)` block (after line 13):

```js
const createAnalyseRouter = require('./routes/analyse');
```

And add this line after `const handlerFactory = createHandlerFactory();` (after line 15):

```js
app.use('/api', createAnalyseRouter(app.db, io));
```

The full updated `server/index.js` should look like:

```js
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const createApp = require('./app');
const { createHandlerFactory } = require('./socket/handlers');
const createAnalyseRouter = require('./routes/analyse');

const app = createApp(path.join(__dirname, 'retro.db'));
const server = http.createServer(app);

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const io = new Server(server, {
  cors: { origin: CLIENT_ORIGIN, methods: ['GET', 'POST'] },
});

app.use('/api', createAnalyseRouter(app.db, io));

const handlerFactory = createHandlerFactory();
io.on('connection', (socket) => {
  handlerFactory.registerHandlers(io, socket, app.db);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

**Step 6: Run all server tests**

```bash
cd /Users/anishtim/workspace/server && npx jest --no-coverage 2>&1 | tail -10
```

Expected: all pass (existing 6 + new 2 = 8 tests).

**Step 7: Commit**

```bash
git -C /Users/anishtim/workspace add server/routes/analyse.js server/tests/analyse.test.js server/index.js
git -C /Users/anishtim/workspace commit -m "feat: add POST /api/sessions/:id/analyse route with Groq streaming"
```

---

### Task 3: Create AnalysisPanel component + test

**Files:**
- Create: `client/src/components/AnalysisPanel.jsx`
- Create: `client/src/components/AnalysisPanel.test.jsx`

**Context:** The panel has three visual states driven by the `state` prop:
- `'loading'` — shimmer skeleton, "Analysing your retro…"
- `'streaming'` — text appears with a blinking cursor `▌`
- `'done'` — text shown, "Copy summary" + "Back to board" buttons appear

All design tokens (`shadow-modal`, `backdrop-blur-xl`, `animate-scale-in`, `gradient-primary`, `animate-shimmer`, `press-scale`) already exist in `index.css`.

---

**Step 1: Write the failing test at `client/src/components/AnalysisPanel.test.jsx`**

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AnalysisPanel from './AnalysisPanel';

test('shows shimmer and loading text in loading state', () => {
  render(<AnalysisPanel state="loading" text="" onClose={() => {}} />);
  expect(screen.getByText(/analysing your retro/i)).toBeInTheDocument();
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
```

**Step 2: Run to verify it fails**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/AnalysisPanel.test.jsx 2>&1 | tail -10
```

Expected: FAIL — `Cannot find module './AnalysisPanel'`

**Step 3: Create `client/src/components/AnalysisPanel.jsx`**

```jsx
export default function AnalysisPanel({ state, text, onClose }) {
  function handleCopy() {
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4">
      <div
        className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
        onClick={state === 'done' ? onClose : undefined}
      />
      <div className="relative z-10 w-full max-w-3xl animate-scale-in">
        <div className="rounded-2xl border border-border/50 bg-card/95 p-8 shadow-modal backdrop-blur-xl">
          {state === 'loading' && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-muted-foreground">✨ Analysing your retro…</p>
              <div className="animate-shimmer h-3 rounded-full" />
              <div className="animate-shimmer h-3 w-3/4 rounded-full" />
              <div className="animate-shimmer h-3 w-1/2 rounded-full" />
            </div>
          )}

          {(state === 'streaming' || state === 'done') && (
            <>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {text}
                {state === 'streaming' && <span className="animate-pulse">▌</span>}
              </div>
              {state === 'done' && (
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={handleCopy}
                    className="rounded-xl gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground press-scale shadow-glow-primary transition-all"
                  >
                    Copy summary
                  </button>
                  <button
                    onClick={onClose}
                    className="rounded-xl border border-border/60 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent transition-all press-scale"
                  >
                    Back to board
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
```

**Step 4: Run tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/components/AnalysisPanel.test.jsx 2>&1 | tail -8
```

Expected: 5/5 pass.

**Step 5: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/components/AnalysisPanel.jsx client/src/components/AnalysisPanel.test.jsx
git -C /Users/anishtim/workspace commit -m "feat: add AnalysisPanel component with loading/streaming/done states"
```

---

### Task 4: Wire Board.jsx — button, socket listeners, panel

**Files:**
- Modify: `client/src/pages/Board.jsx`
- Modify: `client/src/pages/Board.test.jsx` (add one new test)

**Context:** Three changes to `Board.jsx`:
1. Two new state variables: `analysisState` (`'idle'|'loading'|'streaming'|'done'`) and `analysisText` (string)
2. Two new socket listeners in the existing `useEffect` — `analysis_token` and `analysis_done`
3. "Wrap up retro" button in the navbar + `AnalysisPanel` at the bottom of the JSX

The button calls `POST /api/sessions/${id}/analyse` and sets `analysisState` to `'loading'`. Socket events drive the rest.

---

**Step 1: Add one new failing test to `client/src/pages/Board.test.jsx`**

Add this test at the bottom of the file:

```js
test('renders Wrap up retro button after board loads', async () => {
  renderBoard();
  await waitFor(() => expect(screen.getByText('Sprint 10')).toBeInTheDocument());
  expect(screen.getByRole('button', { name: /wrap up retro/i })).toBeInTheDocument();
});
```

**Step 2: Run Board tests — expect 1 failure**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/pages/Board.test.jsx 2>&1 | tail -10
```

Expected: 1 failure — "Wrap up retro" button not found yet.

**Step 3: Update `client/src/pages/Board.jsx`**

Write EXACTLY this content:

```jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import socket from '../socket';
import JoinModal from '../components/JoinModal';
import Column from '../components/Column';
import ParticipantsBar from '../components/ParticipantsBar';
import AnalysisPanel from '../components/AnalysisPanel';

const COLUMNS = ['mad', 'sad', 'glad', 'action'];

export default function Board() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [cards, setCards] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState(() => sessionStorage.getItem('retro_name') || '');
  const [showModal, setShowModal] = useState(!sessionStorage.getItem('retro_name'));
  const [analysisState, setAnalysisState] = useState('idle');
  const [analysisText, setAnalysisText] = useState('');

  useEffect(() => {
    fetch(`/api/sessions/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setNotFound(true); return; }
        setSession(data.session);
        setCards(data.cards);
      });
  }, [id]);

  useEffect(() => {
    if (!name) return;
    socket.emit('join_room', { sessionId: id, name });
    const onCardAdded = (card) => setCards((prev) => [...prev, card]);
    const onCardDeleted = ({ cardId }) => setCards((prev) => prev.filter((c) => c.id !== cardId));
    const onParticipantsUpdated = (list) => setParticipants(list);
    const onAnalysisToken = ({ text }) => {
      setAnalysisState('streaming');
      setAnalysisText((prev) => prev + text);
    };
    const onAnalysisDone = () => setAnalysisState('done');
    socket.on('card_added', onCardAdded);
    socket.on('card_deleted', onCardDeleted);
    socket.on('participants_updated', onParticipantsUpdated);
    socket.on('analysis_token', onAnalysisToken);
    socket.on('analysis_done', onAnalysisDone);
    return () => {
      socket.off('card_added', onCardAdded);
      socket.off('card_deleted', onCardDeleted);
      socket.off('participants_updated', onParticipantsUpdated);
      socket.off('analysis_token', onAnalysisToken);
      socket.off('analysis_done', onAnalysisDone);
    };
  }, [id, name]);

  function handleJoin(enteredName) {
    sessionStorage.setItem('retro_name', enteredName);
    setName(enteredName);
    setShowModal(false);
  }

  function handleAddCard(column, content, owner) {
    socket.emit('card_add', { sessionId: id, column, content, author: name, owner: owner || undefined });
  }

  function handleDeleteCard(cardId) {
    socket.emit('card_delete', { cardId, sessionId: id });
  }

  async function handleWrapUp() {
    setAnalysisState('loading');
    setAnalysisText('');
    await fetch(`/api/sessions/${id}/analyse`, { method: 'POST' });
  }

  if (notFound) return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Retro not found.</p>
    </div>
  );

  if (!session) return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Loading…</p>
    </div>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* Background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, hsl(350 89% 60% / 0.04) 0%, hsl(245 72% 59% / 0.05) 35%, hsl(199 89% 48% / 0.04) 65%, hsl(152 76% 44% / 0.04) 100%)' }}
      />
      <div className="fixed inset-0 bg-dot-pattern opacity-20 pointer-events-none" />

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border/40 bg-card/70 shadow-navbar backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-sm">📋</div>
            <span className="text-base font-bold text-foreground tracking-tight">{session.title}</span>
          </div>
          <div className="flex items-center gap-4">
            <ParticipantsBar participants={participants} />
            <button
              onClick={handleWrapUp}
              disabled={analysisState !== 'idle'}
              className="rounded-xl gradient-primary px-4 py-2 text-xs font-semibold text-primary-foreground press-scale shadow-glow-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {analysisState === 'loading' ? 'Analysing…' : '✨ Wrap up retro'}
            </button>
          </div>
        </div>
      </header>

      {/* Board columns */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => (
            <Column
              key={col}
              name={col}
              cards={cards.filter((c) => c.column === col)}
              currentUser={name}
              onAddCard={(content, owner) => handleAddCard(col, content, owner)}
              onDeleteCard={handleDeleteCard}
            />
          ))}
        </div>
      </main>

      {showModal && <JoinModal onJoin={handleJoin} />}

      {analysisState !== 'idle' && (
        <AnalysisPanel
          state={analysisState}
          text={analysisText}
          onClose={() => { setAnalysisState('idle'); setAnalysisText(''); }}
        />
      )}
    </div>
  );
}
```

**Step 4: Run Board tests**

```bash
cd /Users/anishtim/workspace/client && npx vitest run src/pages/Board.test.jsx 2>&1 | tail -10
```

Expected: 6/6 pass.

**Step 5: Run full client test suite**

```bash
cd /Users/anishtim/workspace/client && npx vitest run 2>&1 | tail -8
```

Expected: 28/28 pass (23 existing + 5 new AnalysisPanel tests).

**Step 6: Commit**

```bash
git -C /Users/anishtim/workspace add client/src/pages/Board.jsx client/src/pages/Board.test.jsx
git -C /Users/anishtim/workspace commit -m "feat: wire Board with Wrap up button, analysis socket listeners, and AnalysisPanel"
```
