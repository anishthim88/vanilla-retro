# AI Retro Summary — Design

**Date:** 2026-02-28

## Goal

Add a "Wrap up retro" button that triggers a live Claude-powered analysis. Every participant in the room watches the AI summary stream in simultaneously via Socket.IO — themes, what's working, and a copy-paste paragraph for sprint notes.

## Decision

**Option B chosen:** Server-side Claude streaming broadcast to all clients via Socket.IO. Ephemeral (no DB storage). Uses existing real-time infrastructure.

## Architecture

### New server endpoint

`POST /api/sessions/:id/analyse`

1. Fetches all cards for the session from SQLite
2. Builds a structured prompt (cards grouped by column)
3. Calls Anthropic API with streaming enabled (`claude-sonnet-4-6`)
4. For each streamed token: broadcasts `analysis_token { text }` to the Socket.IO room
5. On completion: broadcasts `analysis_done` to the room

### New socket events (server → client)

| Event | Payload | Meaning |
|---|---|---|
| `analysis_token` | `{ text: string }` | One streamed chunk from Claude |
| `analysis_done` | `{}` | Claude has finished |

### Dependencies

- `@anthropic-ai/sdk` — install into `server/`
- `ANTHROPIC_API_KEY` — new env var

## Claude Prompt

```
You are a skilled agile coach summarising a team retrospective.

Here are the cards from this sprint's retro:

MAD (frustrations):
{mad cards}

SAD (disappointments):
{sad cards}

GLAD (what went well):
{glad cards}

ACTION ITEMS already identified:
{action cards with owners}

Please provide:
1. THEMES: Identify 3-5 recurring themes from the Mad and Sad cards. Give each theme a short name and one sentence explaining it.
2. WHAT'S WORKING: A brief note on the positive signals from Glad.
3. SUMMARY: A 3-4 sentence paragraph a team can paste into their sprint notes.

Be specific and grounded in the actual cards. Do not invent issues not mentioned.
```

Model: `claude-sonnet-4-6`

## UI — Wrap-Up Flow

### Trigger
- "Wrap up retro" button in the Board navbar (visible to all participants)
- Calls `POST /api/sessions/:id/analyse` on click
- Button becomes disabled + shows spinner while analysis runs

### Panel states

**Loading** — full-screen overlay slides up, shows "✨ Analysing your retro…" with `.animate-shimmer`

**Streaming** — Claude's text appears word-by-word using accumulated `analysis_token` events. Structured into:
- **Themes** section
- **What's working** section
- **Summary** section

**Done** — "Copy summary" button (copies full text to clipboard) + "Back to board" button to dismiss

### Design tokens used
`shadow-modal`, `backdrop-blur-xl`, `animate-scale-in`, `gradient-primary`, `animate-shimmer` — all already defined in `index.css`

## Client State

New state in `Board.jsx`:
```js
const [analysisState, setAnalysisState] = useState('idle'); // 'idle' | 'loading' | 'streaming' | 'done'
const [analysisText, setAnalysisText] = useState('');
```

Socket listeners added to existing `useEffect`:
```js
socket.on('analysis_token', ({ text }) => {
  setAnalysisState('streaming');
  setAnalysisText(prev => prev + text);
});
socket.on('analysis_done', () => setAnalysisState('done'));
```

## New Files

- `server/routes/analyse.js` — the POST endpoint
- `client/src/components/AnalysisPanel.jsx` — the overlay panel component

## Modified Files

- `server/app.js` — register the new route
- `server/index.js` — pass `io` to the analyse route so it can broadcast
- `client/src/pages/Board.jsx` — add analysis state, socket listeners, WrapUp button, AnalysisPanel
- `.env.example` — add `ANTHROPIC_API_KEY`

## What Stays Untouched

- All existing socket events
- All existing components (Card, Column, JoinModal, ParticipantsBar, Home)
- SQLite schema — no new tables or columns needed
