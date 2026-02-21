import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import socket from '../socket';
import JoinModal from '../components/JoinModal';
import Column from '../components/Column';
import ParticipantsBar from '../components/ParticipantsBar';

const COLUMNS = ['mad', 'sad', 'glad', 'action'];

export default function Board() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [cards, setCards] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [name, setName] = useState(() => sessionStorage.getItem('retro_name') || '');
  const [showModal, setShowModal] = useState(!sessionStorage.getItem('retro_name'));

  useEffect(() => {
    fetch(`/api/sessions/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setNotFound(true); return; }
        setSession(data.session);
        setCards(data.cards);
      });
  }, [id]);

  useEffect(() => {
    if (!name) return;
    socket.emit('join_room', { sessionId: id, name });
    const onCardAdded = (card) => setCards((prev) => [...prev, card]);
    const onCardDeleted = ({ cardId }) => setCards((prev) => prev.filter((c) => c.id !== cardId));
    const onParticipantsUpdated = (list) => setParticipants(list);
    socket.on('card_added', onCardAdded);
    socket.on('card_deleted', onCardDeleted);
    socket.on('participants_updated', onParticipantsUpdated);
    return () => {
      socket.off('card_added', onCardAdded);
      socket.off('card_deleted', onCardDeleted);
      socket.off('participants_updated', onParticipantsUpdated);
    };
  }, [id, name]);

  function handleJoin(enteredName) {
    sessionStorage.setItem('retro_name', enteredName);
    setName(enteredName);
    setShowModal(false);
  }

  function handleAddCard(column, content, owner) {
    socket.emit('card_add', { sessionId: id, column, content, author: name, owner: owner || undefined });
  }

  function handleDeleteCard(cardId) {
    socket.emit('card_delete', { cardId, sessionId: id });
  }

  if (notFound) return <div className="state-message">Retro not found.</div>;
  if (!session) return <div className="state-message">Loading…</div>;

  return (
    <div className="board">
      <header className="board-header">
        <span className="board-title">{session.title}</span>
        <ParticipantsBar participants={participants} />
      </header>
      <div className="board-columns">
        {COLUMNS.map((col) => (
          <Column
            key={col}
            name={col}
            cards={cards.filter((c) => c.column === col)}
            currentUser={name}
            onAddCard={(content, owner) => handleAddCard(col, content, owner)}
            onDeleteCard={handleDeleteCard}
          />
        ))}
      </div>
      {showModal && <JoinModal onJoin={handleJoin} />}
    </div>
  );
}
