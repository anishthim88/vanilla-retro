function createHandlerFactory() {
  // Map<sessionId, Map<socketId, name>>
  const rooms = new Map();

  function getParticipants(sessionId) {
    const room = rooms.get(sessionId);
    if (!room) return [];
    return Array.from(room.values());
  }

  function registerHandlers(io, socket, db) {
    socket.on('join_room', ({ sessionId, name }) => {
      socket.join(sessionId);
      if (!rooms.has(sessionId)) rooms.set(sessionId, new Map());
      rooms.get(sessionId).set(socket.id, name);
      io.to(sessionId).emit('participants_updated', getParticipants(sessionId));
    });

    socket.on('card_add', ({ sessionId, column, content, author, owner }) => {
      if (!['mad', 'sad', 'glad', 'action'].includes(column)) return;
      if (!content || !author) return;
      const cardOwner = column === 'action' ? (owner || null) : null;
      const card = db.createCard({ sessionId, column, author, content, owner: cardOwner });
      io.to(sessionId).emit('card_added', card);
    });

    socket.on('card_delete', ({ cardId, sessionId }) => {
      const participantName = rooms.get(sessionId)?.get(socket.id);
      const card = db.getCard(cardId);
      if (!card || card.author !== participantName) return;
      db.deleteCard(cardId);
      io.to(sessionId).emit('card_deleted', { cardId });
    });

    socket.on('disconnect', () => {
      rooms.forEach((room, sessionId) => {
        if (room.has(socket.id)) {
          room.delete(socket.id);
          io.to(sessionId).emit('participants_updated', getParticipants(sessionId));
        }
      });
    });
  }

  return { registerHandlers };
}

module.exports = { createHandlerFactory };
