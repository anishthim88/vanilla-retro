const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');

function createDb(dbPath) {
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      column TEXT NOT NULL,
      author TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );
  `);

  try {
    db.exec('ALTER TABLE cards ADD COLUMN owner TEXT');
  } catch (_) { /* column already exists on existing databases */ }

  return {
    createSession(title) {
      const id = uuidv4();
      const created_at = new Date().toISOString();
      db.prepare('INSERT INTO sessions (id, title, created_at) VALUES (?, ?, ?)').run(id, title, created_at);
      return { id, title, created_at };
    },

    getSession(id) {
      return db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
    },

    getCards(sessionId) {
      return db.prepare('SELECT * FROM cards WHERE session_id = ? ORDER BY created_at ASC').all(sessionId);
    },

    createCard({ sessionId, column, author, content, owner = null }) {
      const id = uuidv4();
      const created_at = new Date().toISOString();
      db.prepare(
        'INSERT INTO cards (id, session_id, column, author, content, owner, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(id, sessionId, column, author, content, owner ?? null, created_at);
      return { id, session_id: sessionId, column, author, content, owner: owner ?? null, created_at };
    },

    getCard(id) {
      return db.prepare('SELECT * FROM cards WHERE id = ?').get(id);
    },

    deleteCard(id) {
      const result = db.prepare('DELETE FROM cards WHERE id = ?').run(id);
      return result.changes > 0;
    },
  };
}

module.exports = createDb;
