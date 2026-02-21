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
  expect(card.owner).toBeNull();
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

test('createCard stores owner and returns it', () => {
  const { id: sessionId } = db.createSession('Sprint');
  const card = db.createCard({ sessionId, column: 'action', author: 'Alice', content: 'Fix CI', owner: 'Bob' });
  expect(card.owner).toBe('Bob');
});

test('createCard without owner returns null owner', () => {
  const { id: sessionId } = db.createSession('Sprint');
  const card = db.createCard({ sessionId, column: 'mad', author: 'Alice', content: 'Too many meetings' });
  expect(card.owner).toBeNull();
});
