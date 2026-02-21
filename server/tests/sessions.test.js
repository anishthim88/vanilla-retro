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
