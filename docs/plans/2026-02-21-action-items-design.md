# Action Items Column Design

**Date:** 2026-02-21

## Goal

Add a fourth "Action Items" column to the retrospective board. Action item cards behave like regular cards but include an optional `owner` field displayed as a styled tag on the card.

## Decisions

- **Anyone** in the session can add action items (no facilitator role needed)
- **Option A** chosen: nullable `owner TEXT` column on the existing `cards` table — minimal blast radius, no structural changes to existing cards or events

## Architecture

### Database

Add a nullable `owner TEXT` column to the `cards` table via `ALTER TABLE`:

```sql
ALTER TABLE cards ADD COLUMN owner TEXT;
```

Existing rows are unaffected (NULL owner). The `createCard()` factory method gains an optional `owner` parameter.

### Server

- `card_add` socket event payload gains an optional `owner` field: `{ sessionId, column, content, author, owner? }`
- Column whitelist in `handlers.js` expands from `['mad', 'sad', 'glad']` to `['mad', 'sad', 'glad', 'action']`
- Owner is only stored when `column === 'action'`; for other columns it is ignored (set to NULL)
- Owner is optional even for action items — cards without an owner are valid

### Client

- `Board.jsx`: add `'action'` to the `COLUMNS` array
- `Column.jsx`: when `name === 'action'`, render a second input for owner in the add-card form beneath the content textarea; pass `owner` to `onAddCard`
- `Board.jsx` `handleAddCard`: forward `owner` to the `card_add` socket event
- `Card.jsx`: if `card.owner` is set, render it as a `.owner-tag` pill
- `index.css`: `.owner-tag` styled as a small indigo pill (accent color), visually distinct from the author name

## Data Flow

```
User fills content + owner → Column form submit
  → onAddCard(content, owner)
    → Board: socket.emit('card_add', { sessionId, column, content, author, owner })
      → Server: validates column, stores card with owner
        → io.to(sessionId).emit('card_added', card)  // card includes owner field
          → All clients: setCards(prev => [...prev, card])
            → Card renders owner tag if card.owner is set
```

## Error Handling

- Non-action columns: `owner` field in socket payload is ignored server-side (stored as NULL)
- Action items with no owner: valid — owner field is optional, no client-side enforcement
- Column validation remains: only `['mad', 'sad', 'glad', 'action']` accepted; others silently dropped

## Testing

- **DB tests**: `createCard` with `owner` field stores and returns it correctly; NULL owner for regular cards
- **Handler tests**: `card_add` for `action` column with and without owner; owner ignored for non-action columns
- **Column tests**: action column add-card form renders an owner input; non-action columns do not
- **Card tests**: renders `.owner-tag` when `card.owner` is present; no tag when absent
