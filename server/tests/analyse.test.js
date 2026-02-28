jest.mock('groq-sdk');
const Groq = require('groq-sdk');
const request = require('supertest');
const createApp = require('../app');
const createAnalyseRouter = require('../routes/analyse');

function makeMockIo() {
  const roomEmit = jest.fn();
  return { to: jest.fn(() => ({ emit: roomEmit })), roomEmit };
}

let app, db, io;

beforeEach(() => {
  process.env.GROQ_API_KEY = 'test-key';

  const mockStream = {
    [Symbol.asyncIterator]: async function* () {
      yield { choices: [{ delta: { content: 'Theme 1\n' } }] };
      yield { choices: [{ delta: { content: 'Summary here.' } }] };
    },
  };
  Groq.mockImplementation(() => ({
    chat: { completions: { create: jest.fn().mockResolvedValue(mockStream) } },
  }));

  io = makeMockIo();
  app = createApp(':memory:');
  db = app.db;
  app.use('/api', createAnalyseRouter(db, io));
});

afterEach(() => {
  delete process.env.GROQ_API_KEY;
});

test('POST /api/sessions/:id/analyse streams tokens and emits analysis_done', async () => {
  const { id: sessionId } = db.createSession('Test Sprint');
  db.createCard({ sessionId, column: 'mad', author: 'Alice', content: 'Too many bugs' });
  db.createCard({ sessionId, column: 'glad', author: 'Alice', content: 'Good PR reviews' });

  const res = await request(app)
    .post(`/api/sessions/${sessionId}/analyse`)
    .expect(200);

  // Drain microtasks so the async streaming loop finishes
  await new Promise(resolve => setImmediate(resolve));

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

describe('when Groq fails', () => {
  beforeEach(() => {
    // Re-mock Groq with a failing implementation before creating the router,
    // so the client captured at router-creation time uses the failing mock.
    Groq.mockImplementation(() => ({
      chat: { completions: { create: jest.fn().mockRejectedValue(new Error('API down')) } },
    }));

    io = makeMockIo();
    app = createApp(':memory:');
    db = app.db;
    app.use('/api', createAnalyseRouter(db, io));
  });

  test('POST /api/sessions/:id/analyse emits analysis_error when Groq fails', async () => {
    const { id: sessionId } = db.createSession('Fail Sprint');

    await request(app)
      .post(`/api/sessions/${sessionId}/analyse`)
      .expect(200);

    await new Promise(resolve => setImmediate(resolve));

    expect(io.roomEmit).toHaveBeenCalledWith('analysis_error', { message: 'Analysis failed. Please try again.' });
  });
});
