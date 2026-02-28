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
