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
