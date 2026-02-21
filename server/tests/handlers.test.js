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

test('card_add with action column stores owner and broadcasts it', () => {
  const { id: sessionId } = db.createSession('Test');
  socket.trigger('join_room', { sessionId, name: 'Alice' });
  io.to.mockClear();
  socket.trigger('card_add', { sessionId, column: 'action', content: 'Fix CI', author: 'Alice', owner: 'Bob' });
  expect(io.roomEmit).toHaveBeenCalledWith(
    'card_added',
    expect.objectContaining({ column: 'action', content: 'Fix CI', owner: 'Bob' })
  );
  expect(db.getCards(sessionId)[0].owner).toBe('Bob');
});

test('card_add with non-action column ignores owner', () => {
  const { id: sessionId } = db.createSession('Test');
  socket.trigger('join_room', { sessionId, name: 'Alice' });
  io.to.mockClear();
  socket.trigger('card_add', { sessionId, column: 'mad', content: 'Ugh', author: 'Alice', owner: 'Bob' });
  expect(io.roomEmit).toHaveBeenCalledWith(
    'card_added',
    expect.objectContaining({ owner: null })
  );
  expect(db.getCards(sessionId)[0].owner).toBeNull();
});
