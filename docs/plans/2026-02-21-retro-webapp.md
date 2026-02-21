# Retrospective Webapp Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a real-time Mad/Sad/Glad retrospective board where teams join via a shareable URL, enter a display name, and add/delete cards collaboratively.

**Architecture:** Monorepo with `server/` and `client/` directories. Express + Socket.IO backend with SQLite persistence via `better-sqlite3`. React + Vite frontend connects via WebSocket proxy. Sessions are identified by UUID; board accessible at `/board/:id`. Participants tracked in-memory only.

**Tech Stack:** Node.js 20, Express 4, Socket.IO 4, better-sqlite3, uuid, React 18, Vite 5, React Router v6, socket.io-client, Jest + supertest (server), Vitest + React Testing Library (client)

---

### Task 1: Initialize project directories and install dependencies

**Files:**
- Create: `server/package.json`
- Create: `client/package.json`
- Create: `client/index.html`
- Create: `client/vite.config.js`
- Create: `client/src/setupTests.js`

**Step 1: Create directories**

```bash
mkdir -p server client/src
```

**Step 2: Write `server/package.json`**

```json
{
  "name": "retro-server",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "test": "jest --runInBand"
  },
  "dependencies": {
    "better-sqlite3": "^9.4.3",
    "cors": "^2.8.5",
    "express": "^4.18.3",
    "socket.io": "^4.7.4",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "nodemon": "^3.1.0",
    "supertest": "^7.0.0"
  }
}
```

**Step 3: Install server dependencies**

```bash
cd server && npm install
```

Expected: `node_modules` created; no errors.

**Step 4: Write `client/package.json`**

```json
{
  "name": "retro-client",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "socket.io-client": "^4.7.4"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.2",
    "@testing-library/react": "^14.2.1",
    "@testing-library/user-event": "^14.5.2",
    "@vitejs/plugin-react": "^4.2.1",
    "jsdom": "^24.0.0",
    "vite": "^5.1.4",
    "vitest": "^1.3.1"
  }
}
```

**Step 5: Install client dependencies**

```bash
cd client && npm install
```

Expected: `node_modules` created; no errors.

**Step 6: Write `client/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Retro Board</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

**Step 7: Write `client/vite.config.js`**

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
      '/socket.io': {
        target: 'http://localhost:3001',
        ws: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
});
```

**Step 8: Write `client/src/setupTests.js`**

```javascript
import '@testing-library/jest-dom';
```

**Step 9: Commit**

```bash
git add server/package.json server/package-lock.json \
        client/package.json client/package-lock.json \
        client/index.html client/vite.config.js client/src/setupTests.js
git commit -m "chore: initialize server and client projects"
```

---

### Task 2: Database layer

**Files:**
- Create: `server/db.js`
- Create: `server/tests/db.test.js`

**Step 1: Write failing tests**

```bash
mkdir -p server/tests
```

Create `server/tests/db.test.js`:

```javascript
const createDb = require('../db');

let db;
beforeEach(() => {
  db = createDb(':memory:');
});

test('createSession returns id, title, created_at', () => {
  const session = db.createSession('Sprint 42');
  expect(session.id).toMatch(/^[0-9a-f-]{36}$/);
  expect(session.title).toBe('Sprint 42');
  expect(session.created_at).toBeDefined();
});

test('getSession returns session by id', () => {
  const { id } = db.createSession('Sprint 42');
  expect(db.getSession(id).title).toBe('Sprint 42');
});

test('getSession returns undefined for unknown id', () => {
  expect(db.getSession('nope')).toBeUndefined();
});

test('createCard returns card with all fields', () => {
  const { id: sessionId } = db.createSession('Sprint 42');
  const card = db.createCard({ sessionId, column: 'mad', author: 'Alice', content: 'Too many meetings' });
  expect(card.id).toMatch(/^[0-9a-f-]{36}$/);
  expect(card.session_id).toBe(sessionId);
  expect(card.column).toBe('mad');
  expect(card.author).toBe('Alice');
  expect(card.content).toBe('Too many meetings');
});

test('getCards returns cards for session in insertion order', () => {
  const { id: sessionId } = db.createSession('Sprint 42');
  db.createCard({ sessionId, column: 'glad', author: 'Bob', content: 'Shipped on time' });
  db.createCard({ sessionId, column: 'sad', author: 'Alice', content: 'Scope creep' });
  const cards = db.getCards(sessionId);
  expect(cards).toHaveLength(2);
  expect(cards[0].content).toBe('Shipped on time');
});

test('deleteCard removes card and returns true', () => {
  const { id: sessionId } = db.createSession('Sprint 42');
  const card = db.createCard({ sessionId, column: 'mad', author: 'Alice', content: 'Test' });
  expect(db.deleteCard(card.id)).toBe(true);
  expect(db.getCards(sessionId)).toHaveLength(0);
});

test('deleteCard returns false for nonexistent id', () => {
  expect(db.deleteCard('nope')).toBe(false);
});
```

**Step 2: Run tests to verify they fail**

```bash
cd server && npx jest tests/db.test.js
```

Expected: FAIL — `Cannot find module '../db'`

**Step 3: Implement `server/db.js`**

```javascript
const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');

function createDb(dbPath) {
  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      column TEXT NOT NULL,
      author TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );
  `);

  return {
    createSession(title) {
      const id = uuidv4();
      const created_at = new Date().toISOString();
      db.prepare('INSERT INTO sessions (id, title, created_at) VALUES (?, ?, ?)').run(id, title, created_at);
      return { id, title, created_at };
    },

    getSession(id) {
      return db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
    },

    getCards(sessionId) {
      return db.prepare('SELECT * FROM cards WHERE session_id = ? ORDER BY created_at ASC').all(sessionId);
    },

    createCard({ sessionId, column, author, content }) {
      const id = uuidv4();
      const created_at = new Date().toISOString();
      db.prepare(
        'INSERT INTO cards (id, session_id, column, author, content, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(id, sessionId, column, author, content, created_at);
      return { id, session_id: sessionId, column, author, content, created_at };
    },

    deleteCard(id) {
      const result = db.prepare('DELETE FROM cards WHERE id = ?').run(id);
      return result.changes > 0;
    },
  };
}

module.exports = createDb;
```

**Step 4: Run tests to verify they pass**

```bash
cd server && npx jest tests/db.test.js
```

Expected: PASS — 7 tests

**Step 5: Commit**

```bash
git add server/db.js server/tests/db.test.js
git commit -m "feat: add database layer with SQLite"
```

---

### Task 3: Sessions REST API

**Files:**
- Create: `server/app.js`
- Create: `server/routes/sessions.js`
- Create: `server/tests/sessions.test.js`

**Step 1: Write failing tests**

Create `server/tests/sessions.test.js`:

```javascript
const request = require('supertest');
const createApp = require('../app');

let app;
beforeEach(() => {
  app = createApp(':memory:');
});

test('POST /api/sessions creates session with default title', async () => {
  const res = await request(app).post('/api/sessions').send({});
  expect(res.status).toBe(201);
  expect(res.body.id).toMatch(/^[0-9a-f-]{36}$/);
  expect(res.body.title).toBeDefined();
});

test('POST /api/sessions creates session with provided title', async () => {
  const res = await request(app).post('/api/sessions').send({ title: 'Sprint Review' });
  expect(res.status).toBe(201);
  expect(res.body.title).toBe('Sprint Review');
});

test('GET /api/sessions/:id returns session with empty cards', async () => {
  const { body: { id } } = await request(app).post('/api/sessions').send({ title: 'Test' });
  const res = await request(app).get(`/api/sessions/${id}`);
  expect(res.status).toBe(200);
  expect(res.body.session.id).toBe(id);
  expect(res.body.cards).toEqual([]);
});

test('GET /api/sessions/:id returns 404 for unknown id', async () => {
  const res = await request(app).get('/api/sessions/nope');
  expect(res.status).toBe(404);
  expect(res.body.error).toBe('Session not found');
});
```

**Step 2: Run tests to verify they fail**

```bash
cd server && npx jest tests/sessions.test.js
```

Expected: FAIL — `Cannot find module '../app'`

**Step 3: Implement `server/routes/sessions.js`**

```javascript
const express = require('express');

function createSessionsRouter(db) {
  const router = express.Router();

  router.post('/', (req, res) => {
    const title =
      req.body.title ||
      new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const session = db.createSession(title);
    res.status(201).json(session);
  });

  router.get('/:id', (req, res) => {
    const session = db.getSession(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    const cards = db.getCards(req.params.id);
    res.json({ session, cards });
  });

  return router;
}

module.exports = createSessionsRouter;
```

**Step 4: Implement `server/app.js`**

```javascript
const express = require('express');
const cors = require('cors');
const path = require('path');
const createDb = require('./db');
const createSessionsRouter = require('./routes/sessions');

function createApp(dbPath) {
  const db = createDb(dbPath || path.join(__dirname, 'retro.db'));
  const app = express();

  app.use(cors({ origin: 'http://localhost:5173' }));
  app.use(express.json());
  app.use('/api/sessions', createSessionsRouter(db));

  app.db = db; // exposed for socket handlers
  return app;
}

module.exports = createApp;
```

**Step 5: Run tests to verify they pass**

```bash
cd server && npx jest tests/sessions.test.js
```

Expected: PASS — 4 tests

**Step 6: Commit**

```bash
git add server/app.js server/routes/sessions.js server/tests/sessions.test.js
git commit -m "feat: add sessions REST API"
```

---

### Task 4: Socket.IO handlers

**Files:**
- Create: `server/socket/handlers.js`
- Create: `server/tests/handlers.test.js`

**Step 1: Write failing tests**

```bash
mkdir -p server/socket
```

Create `server/tests/handlers.test.js`:

```javascript
const { createHandlerFactory } = require('../socket/handlers');
const createDb = require('../db');

function makeMockSocket(id) {
  const listeners = {};
  return {
    id,
    join: jest.fn(),
    on: (event, cb) => { listeners[event] = cb; },
    emit: jest.fn(),
    trigger: (event, data) => listeners[event]?.(data),
  };
}

function makeMockIo() {
  const roomEmit = jest.fn();
  return {
    to: jest.fn(() => ({ emit: roomEmit })),
    roomEmit,
  };
}

let db, io, socket, factory;
beforeEach(() => {
  db = createDb(':memory:');
  io = makeMockIo();
  socket = makeMockSocket('socket-1');
  factory = createHandlerFactory();
  factory.registerHandlers(io, socket, db);
});

test('join_room joins the socket room and broadcasts participants', () => {
  const { id: sessionId } = db.createSession('Test');
  socket.trigger('join_room', { sessionId, name: 'Alice' });
  expect(socket.join).toHaveBeenCalledWith(sessionId);
  expect(io.to).toHaveBeenCalledWith(sessionId);
  expect(io.roomEmit).toHaveBeenCalledWith('participants_updated', ['Alice']);
});

test('card_add persists card and broadcasts card_added', () => {
  const { id: sessionId } = db.createSession('Test');
  socket.trigger('join_room', { sessionId, name: 'Alice' });
  io.to.mockClear();
  socket.trigger('card_add', { sessionId, column: 'mad', content: 'Too many bugs', author: 'Alice' });
  expect(io.roomEmit).toHaveBeenCalledWith(
    'card_added',
    expect.objectContaining({ column: 'mad', content: 'Too many bugs', author: 'Alice' })
  );
  expect(db.getCards(sessionId)).toHaveLength(1);
});

test('card_delete removes card and broadcasts card_deleted', () => {
  const { id: sessionId } = db.createSession('Test');
  const card = db.createCard({ sessionId, column: 'sad', author: 'Bob', content: 'Test' });
  socket.trigger('join_room', { sessionId, name: 'Bob' });
  io.to.mockClear();
  socket.trigger('card_delete', { cardId: card.id, sessionId });
  expect(io.roomEmit).toHaveBeenCalledWith('card_deleted', { cardId: card.id });
  expect(db.getCards(sessionId)).toHaveLength(0);
});

test('disconnect removes participant and broadcasts participants_updated', () => {
  const { id: sessionId } = db.createSession('Test');
  socket.trigger('join_room', { sessionId, name: 'Alice' });
  io.to.mockClear();
  socket.trigger('disconnect');
  expect(io.roomEmit).toHaveBeenCalledWith('participants_updated', []);
});
```

**Step 2: Run tests to verify they fail**

```bash
cd server && npx jest tests/handlers.test.js
```

Expected: FAIL — `Cannot find module '../socket/handlers'`

**Step 3: Implement `server/socket/handlers.js`**

```javascript
function createHandlerFactory() {
  // Map<sessionId, Map<socketId, name>>
  const rooms = new Map();

  function getParticipants(sessionId) {
    const room = rooms.get(sessionId);
    if (!room) return [];
    return Array.from(room.values());
  }

  function registerHandlers(io, socket, db) {
    socket.on('join_room', ({ sessionId, name }) => {
      socket.join(sessionId);
      if (!rooms.has(sessionId)) rooms.set(sessionId, new Map());
      rooms.get(sessionId).set(socket.id, name);
      io.to(sessionId).emit('participants_updated', getParticipants(sessionId));
    });

    socket.on('card_add', ({ sessionId, column, content, author }) => {
      const card = db.createCard({ sessionId, column, author, content });
      io.to(sessionId).emit('card_added', card);
    });

    socket.on('card_delete', ({ cardId, sessionId }) => {
      db.deleteCard(cardId);
      io.to(sessionId).emit('card_deleted', { cardId });
    });

    socket.on('disconnect', () => {
      rooms.forEach((room, sessionId) => {
        if (room.has(socket.id)) {
          room.delete(socket.id);
          io.to(sessionId).emit('participants_updated', getParticipants(sessionId));
        }
      });
    });
  }

  return { registerHandlers };
}

module.exports = { createHandlerFactory };
```

**Step 4: Run tests to verify they pass**

```bash
cd server && npx jest tests/handlers.test.js
```

Expected: PASS — 4 tests

**Step 5: Commit**

```bash
git add server/socket/handlers.js server/tests/handlers.test.js
git commit -m "feat: add Socket.IO room handlers"
```

---

### Task 5: Server entry point

**Files:**
- Create: `server/index.js`

**Step 1: Write `server/index.js`**

No tests for this file — it's the wiring layer. Verify manually in Task 14.

```javascript
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const createApp = require('./app');
const { createHandlerFactory } = require('./socket/handlers');

const app = createApp(path.join(__dirname, 'retro.db'));
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] },
});

const handlerFactory = createHandlerFactory();
io.on('connection', (socket) => {
  handlerFactory.registerHandlers(io, socket, app.db);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

**Step 2: Verify server starts**

```bash
cd server && node index.js
```

Expected: `Server running on port 3001`
Stop with `Ctrl+C`.

**Step 3: Commit**

```bash
git add server/index.js
git commit -m "feat: wire up Express server with Socket.IO"
```

---

### Task 6: React entry point and routing

**Files:**
- Create: `client/src/main.jsx`
- Create: `client/src/App.jsx`

**Step 1: Write `client/src/main.jsx`**

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Step 2: Write `client/src/App.jsx`**

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Board from './pages/Board';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/board/:id" element={<Board />} />
      </Routes>
    </BrowserRouter>
  );
}
```

**Step 3: Commit**

```bash
git add client/src/main.jsx client/src/App.jsx
git commit -m "feat: add React entry point and router"
```

---

### Task 7: Socket client module

**Files:**
- Create: `client/src/socket.js`

This module is a singleton — tests will mock it via `vi.mock('./socket')`.

**Step 1: Write `client/src/socket.js`**

```javascript
import { io } from 'socket.io-client';

const socket = io();

export default socket;
```

**Step 2: Commit**

```bash
git add client/src/socket.js
git commit -m "feat: add socket.io client singleton"
```

---

### Task 8: JoinModal component

**Files:**
- Create: `client/src/components/JoinModal.jsx`
- Create: `client/src/components/JoinModal.test.jsx`

**Step 1: Write failing tests**

```bash
mkdir -p client/src/components
```

Create `client/src/components/JoinModal.test.jsx`:

```jsx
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
```

**Step 2: Run tests to verify they fail**

```bash
cd client && npx vitest run src/components/JoinModal.test.jsx
```

Expected: FAIL — `Cannot find module './JoinModal'`

**Step 3: Implement `client/src/components/JoinModal.jsx`**

```jsx
import { useState } from 'react';

export default function JoinModal({ onJoin }) {
  const [name, setName] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (name.trim()) onJoin(name.trim());
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', minWidth: '320px' }}>
        <h2>Join the Retro</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            style={{ display: 'block', width: '100%', marginBottom: '1rem', padding: '0.5rem' }}
          />
          <button type="submit" disabled={!name.trim()}>Join</button>
        </form>
      </div>
    </div>
  );
}
```

**Step 4: Run tests to verify they pass**

```bash
cd client && npx vitest run src/components/JoinModal.test.jsx
```

Expected: PASS — 3 tests

**Step 5: Commit**

```bash
git add client/src/components/JoinModal.jsx client/src/components/JoinModal.test.jsx
git commit -m "feat: add JoinModal component"
```

---

### Task 9: Card component

**Files:**
- Create: `client/src/components/Card.jsx`
- Create: `client/src/components/Card.test.jsx`

**Step 1: Write failing tests**

Create `client/src/components/Card.test.jsx`:

```jsx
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
```

**Step 2: Run tests to verify they fail**

```bash
cd client && npx vitest run src/components/Card.test.jsx
```

Expected: FAIL — `Cannot find module './Card'`

**Step 3: Implement `client/src/components/Card.jsx`**

```jsx
export default function Card({ card, isOwn, onDelete }) {
  return (
    <div style={{ background: '#f9f9f9', border: '1px solid #ddd', borderRadius: '6px', padding: '0.75rem', marginBottom: '0.5rem' }}>
      <p style={{ margin: '0 0 0.5rem' }}>{card.content}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <small style={{ color: '#888' }}>{card.author}</small>
        {isOwn && (
          <button onClick={onDelete} style={{ fontSize: '0.75rem', color: '#c00', background: 'none', border: 'none', cursor: 'pointer' }}>
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
```

**Step 4: Run tests to verify they pass**

```bash
cd client && npx vitest run src/components/Card.test.jsx
```

Expected: PASS — 3 tests

**Step 5: Commit**

```bash
git add client/src/components/Card.jsx client/src/components/Card.test.jsx
git commit -m "feat: add Card component"
```

---

### Task 10: Column component

**Files:**
- Create: `client/src/components/Column.jsx`
- Create: `client/src/components/Column.test.jsx`

**Step 1: Write failing tests**

Create `client/src/components/Column.test.jsx`:

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Column from './Column';

const cards = [
  { id: '1', content: 'Too many meetings', author: 'Alice', column: 'mad', session_id: 's1', created_at: '' },
  { id: '2', content: 'Scope creep', author: 'Bob', column: 'mad', session_id: 's1', created_at: '' },
];

test('renders column heading with card count', () => {
  render(<Column name="mad" cards={cards} currentUser="Alice" onAddCard={() => {}} onDeleteCard={() => {}} />);
  expect(screen.getByRole('heading', { name: /Mad.*2/ })).toBeInTheDocument();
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
```

**Step 2: Run tests to verify they fail**

```bash
cd client && npx vitest run src/components/Column.test.jsx
```

Expected: FAIL — `Cannot find module './Column'`

**Step 3: Implement `client/src/components/Column.jsx`**

```jsx
import { useState } from 'react';
import Card from './Card';

const COLUMN_LABELS = { mad: '😤 Mad', sad: '😢 Sad', glad: '😊 Glad' };

export default function Column({ name, cards, currentUser, onAddCard, onDeleteCard }) {
  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (text.trim()) {
      onAddCard(text.trim());
      setText('');
      setAdding(false);
    }
  }

  return (
    <div style={{ flex: 1, minWidth: '260px' }}>
      <h2>{COLUMN_LABELS[name]} ({cards.length})</h2>
      {cards.map((card) => (
        <Card
          key={card.id}
          card={card}
          isOwn={card.author === currentUser}
          onDelete={() => onDeleteCard(card.id)}
        />
      ))}
      {adding ? (
        <form onSubmit={handleSubmit}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's on your mind?"
            autoFocus
            style={{ display: 'block', width: '100%', marginBottom: '0.5rem' }}
          />
          <button type="submit">Add</button>
          <button type="button" onClick={() => setAdding(false)} style={{ marginLeft: '0.5rem' }}>Cancel</button>
        </form>
      ) : (
        <button onClick={() => setAdding(true)}>+ Add card</button>
      )}
    </div>
  );
}
```

**Step 4: Run tests to verify they pass**

```bash
cd client && npx vitest run src/components/Column.test.jsx
```

Expected: PASS — 4 tests

**Step 5: Commit**

```bash
git add client/src/components/Column.jsx client/src/components/Column.test.jsx
git commit -m "feat: add Column component"
```

---

### Task 11: ParticipantsBar component

**Files:**
- Create: `client/src/components/ParticipantsBar.jsx`
- Create: `client/src/components/ParticipantsBar.test.jsx`

**Step 1: Write failing tests**

Create `client/src/components/ParticipantsBar.test.jsx`:

```jsx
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
```

**Step 2: Run tests to verify they fail**

```bash
cd client && npx vitest run src/components/ParticipantsBar.test.jsx
```

Expected: FAIL — `Cannot find module './ParticipantsBar'`

**Step 3: Implement `client/src/components/ParticipantsBar.jsx`**

```jsx
export default function ParticipantsBar({ participants }) {
  if (participants.length === 0) return null;
  return (
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      {participants.map((name) => (
        <span key={name} style={{ background: '#e0e0e0', borderRadius: '999px', padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
          {name}
        </span>
      ))}
    </div>
  );
}
```

**Step 4: Run tests to verify they pass**

```bash
cd client && npx vitest run src/components/ParticipantsBar.test.jsx
```

Expected: PASS — 2 tests

**Step 5: Commit**

```bash
git add client/src/components/ParticipantsBar.jsx client/src/components/ParticipantsBar.test.jsx
git commit -m "feat: add ParticipantsBar component"
```

---

### Task 12: Home page

**Files:**
- Create: `client/src/pages/Home.jsx`
- Create: `client/src/pages/Home.test.jsx`

**Step 1: Write failing tests**

```bash
mkdir -p client/src/pages
```

Create `client/src/pages/Home.test.jsx`:

```jsx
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
```

**Step 2: Run tests to verify they fail**

```bash
cd client && npx vitest run src/pages/Home.test.jsx
```

Expected: FAIL — `Cannot find module './Home'`

**Step 3: Implement `client/src/pages/Home.jsx`**

```jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    const body = title.trim() ? { title: title.trim() } : {};
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const session = await res.json();
    navigate(`/board/${session.id}`);
  }

  return (
    <div style={{ maxWidth: '480px', margin: '4rem auto', padding: '2rem', textAlign: 'center' }}>
      <h1>Retrospective Board</h1>
      <p>Mad · Sad · Glad</p>
      <form onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Retro title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ display: 'block', width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
        />
        <button type="submit" disabled={loading} style={{ padding: '0.5rem 1.5rem' }}>
          {loading ? 'Creating...' : 'Start a Retro'}
        </button>
      </form>
    </div>
  );
}
```

**Step 4: Run tests to verify they pass**

```bash
cd client && npx vitest run src/pages/Home.test.jsx
```

Expected: PASS — 3 tests

**Step 5: Commit**

```bash
git add client/src/pages/Home.jsx client/src/pages/Home.test.jsx
git commit -m "feat: add Home page"
```

---

### Task 13: Board page with socket integration

**Files:**
- Create: `client/src/pages/Board.jsx`
- Create: `client/src/pages/Board.test.jsx`

**Step 1: Write failing tests**

Socket is mocked so tests don't need a real server.

Create `client/src/pages/Board.test.jsx`:

```jsx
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
  expect(screen.getByText(/join the retro/i)).toBeInTheDocument();
});
```

**Step 2: Run tests to verify they fail**

```bash
cd client && npx vitest run src/pages/Board.test.jsx
```

Expected: FAIL — `Cannot find module './Board'`

**Step 3: Implement `client/src/pages/Board.jsx`**

```jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import socket from '../socket';
import JoinModal from '../components/JoinModal';
import Column from '../components/Column';
import ParticipantsBar from '../components/ParticipantsBar';

const COLUMNS = ['mad', 'sad', 'glad'];

export default function Board() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [cards, setCards] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState(() => sessionStorage.getItem('retro_name') || '');
  const [showModal, setShowModal] = useState(!sessionStorage.getItem('retro_name'));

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
    socket.on('card_added', (card) => setCards((prev) => [...prev, card]));
    socket.on('card_deleted', ({ cardId }) => setCards((prev) => prev.filter((c) => c.id !== cardId)));
    socket.on('participants_updated', (list) => setParticipants(list));
    return () => {
      socket.off('card_added');
      socket.off('card_deleted');
      socket.off('participants_updated');
    };
  }, [id, name]);

  function handleJoin(enteredName) {
    sessionStorage.setItem('retro_name', enteredName);
    setName(enteredName);
    setShowModal(false);
  }

  function handleAddCard(column, content) {
    socket.emit('card_add', { sessionId: id, column, content, author: name });
  }

  function handleDeleteCard(cardId) {
    socket.emit('card_delete', { cardId, sessionId: id });
  }

  if (notFound) return <div style={{ padding: '2rem' }}>Retro not found.</div>;
  if (!session) return <div style={{ padding: '2rem' }}>Loading...</div>;

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1>{session.title}</h1>
      <ParticipantsBar participants={participants} />
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        {COLUMNS.map((col) => (
          <Column
            key={col}
            name={col}
            cards={cards.filter((c) => c.column === col)}
            currentUser={name}
            onAddCard={(content) => handleAddCard(col, content)}
            onDeleteCard={handleDeleteCard}
          />
        ))}
      </div>
      {showModal && <JoinModal onJoin={handleJoin} />}
    </div>
  );
}
```

**Step 4: Run tests to verify they pass**

```bash
cd client && npx vitest run src/pages/Board.test.jsx
```

Expected: PASS — 5 tests

**Step 5: Run all client tests**

```bash
cd client && npx vitest run
```

Expected: PASS — all 20 tests

**Step 6: Run all server tests**

```bash
cd server && npx jest
```

Expected: PASS — all 15 tests

**Step 7: Commit**

```bash
git add client/src/pages/Board.jsx client/src/pages/Board.test.jsx
git commit -m "feat: add Board page with socket integration"
```

---

### Task 14: Smoke test (manual)

Start both servers and verify end-to-end behavior.

**Step 1: Start the server**

In terminal 1:
```bash
cd server && npm run dev
```

Expected: `Server running on port 3001`

**Step 2: Start the client**

In terminal 2:
```bash
cd client && npm run dev
```

Expected: `Local: http://localhost:5173`

**Step 3: Run through the checklist**

Open `http://localhost:5173` in two separate browser tabs (Tab A and Tab B).

- [ ] **Tab A:** Click "Start a Retro" → URL changes to `/board/<uuid>`
- [ ] **Tab A:** Join modal appears → enter name "Alice" → click Join → modal disappears
- [ ] **Tab B:** Open same URL → join as "Bob"
- [ ] Both tabs: "Alice" and "Bob" appear in the participants bar
- [ ] **Tab A:** Add a card to Mad column → card appears in Tab A immediately → card appears in Tab B immediately
- [ ] **Tab B:** Add a card to Glad column → appears in both tabs
- [ ] **Tab A:** Delete own card → disappears in both tabs
- [ ] **Tab A:** Bob's card has no delete button; Alice's does
- [ ] **Tab A:** Refresh page → cards still present (persisted in SQLite)
- [ ] **Tab B:** Close tab → Bob disappears from participants bar in Tab A

**Step 4: Final commit**

```bash
git add .
git commit -m "chore: project complete — retrospective webapp"
```
