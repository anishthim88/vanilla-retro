# Retrospective Webapp — Design

**Date:** 2026-02-21

## Overview

A real-time, collaborative retrospective board using the Mad / Sad / Glad format. Teams join via a shareable URL, enter a display name, and add or delete cards in three columns. No login required. Sessions persist in SQLite.

---

## Architecture

```
browser (React + Vite)
    │  HTTP GET /          → Home page
    │  HTTP GET /board/:id → Board page
    │  WS (Socket.IO)      → real-time events
    ▼
Node.js / Express
    │  REST: POST /api/sessions  (create retro)
    │  REST: GET  /api/sessions/:id  (load board state)
    │  Socket.IO server (rooms by session ID)
    ▼
SQLite (better-sqlite3)
    sessions(id, title, created_at)
    cards(id, session_id, column, author, content, created_at)
```

Participants are tracked **in memory only** (socket connections) — not persisted.

---

## Pages & Components

### Home page (`/`)
- "Start a Retro" button — calls `POST /api/sessions`, redirects to `/board/:id`
- Optional retro title input (defaults to today's date)

### Board page (`/board/:id`)
- **Join modal** — shown on first visit; prompts for display name (stored in `sessionStorage`)
- **Three columns**: Mad | Sad | Glad
  - Column header + card count
  - Scrollable card list
  - "Add card" button → inline text input → submit
- **Card** — shows author name, content, delete button (own cards only)
- **Participants bar** — strip showing who's currently in the room

---

## Data Flow & Real-time Events

### Creating a retro
1. `POST /api/sessions` → server creates DB row, returns `{ id, title }`
2. Browser redirects to `/board/:id`

### Joining a board
1. `GET /api/sessions/:id` fetches existing cards on page load
2. Join modal → user enters name → socket emits `join_room { sessionId, name }`
3. Server adds to Socket.IO room, broadcasts `participants_updated` to room

### Adding a card
1. User submits text → socket emits `card_add { sessionId, column, content, author }`
2. Server writes to SQLite, broadcasts `card_added { card }` to all in room

### Deleting a card
1. User clicks delete → socket emits `card_delete { cardId }`
2. Server verifies author, deletes from SQLite, broadcasts `card_deleted { cardId }` to room

### Disconnect
- Server removes participant from in-memory map, broadcasts `participants_updated`

---

## Error Handling

| Scenario | Handling |
|---|---|
| Invalid session ID | 404 from server; board shows "Retro not found" |
| Socket disconnect | Socket.IO auto-reconnects; board state reloads |
| Empty card submit | Client-side validation, no server round-trip |
| Deleting another user's card | Server ignores the request |

---

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Real-time | Socket.IO |
| Database | SQLite via `better-sqlite3` |
| Auth | Display name in `sessionStorage`, no login |

---

## Out of Scope (v1)

- Voting / dot voting on cards
- Card grouping or themes
- Multiple retro formats
- User accounts or history view
- Export to PDF/CSV
