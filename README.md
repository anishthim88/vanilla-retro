# Retro Board

A real-time retrospective board with four columns: **Mad**, **Sad**, **Glad**, and **Action Items**.

Built with React 18, Vite, Tailwind CSS, Node.js, Socket.IO, and SQLite.

## Prerequisites

- Node.js 18+
- npm

## Setup

**1. Install dependencies**

```bash
# Server
cd server && npm install

# Client
cd ../client && npm install
```

**2. Configure environment (optional)**

```bash
cp .env.example .env
# Edit .env if you need non-default ports or a production client origin
```

## Running locally

Open two terminals:

**Terminal 1 — Server**
```bash
cd server
npm run dev
```

**Terminal 2 — Client**
```bash
cd client
npm run dev
```

Then open **http://localhost:5173**.

## Project structure

```
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── components/   # Card, Column, JoinModal, ParticipantsBar
│   │   ├── pages/        # Home, Board
│   │   └── lib/          # retro.js (COLUMN_CONFIG), utils.js (cn helper)
│   └── tailwind.config.js
├── server/          # Express + Socket.IO backend
│   ├── socket/      # Socket event handlers
│   ├── db.js        # SQLite via better-sqlite3
│   └── index.js
└── docs/            # Design docs and plans
```

## Running tests

```bash
# Client tests (Vitest)
cd client && npm test

# Server tests (Jest)
cd server && npm test
```
