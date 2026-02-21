const express = require('express');

function createSessionsRouter(db) {
  const router = express.Router();

  router.post('/', (req, res) => {
    const title =
      req.body.title ||
      new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const session = db.createSession(title);
    res.status(201).json(session);
  });

  router.get('/:id', (req, res) => {
    const session = db.getSession(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    const cards = db.getCards(req.params.id);
    res.json({ session, cards });
  });

  return router;
}

module.exports = createSessionsRouter;
