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

  if (notFound) return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Retro not found.</p>
    </div>
  );

  if (!session) return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-muted-foreground">Loading…</p>
    </div>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* Background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, hsl(350 89% 60% / 0.04) 0%, hsl(245 72% 59% / 0.05) 35%, hsl(199 89% 48% / 0.04) 65%, hsl(152 76% 44% / 0.04) 100%)' }}
      />
      <div className="fixed inset-0 bg-dot-pattern opacity-20 pointer-events-none" />

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border/40 bg-card/70 shadow-navbar backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-sm">📋</div>
            <span className="text-base font-bold text-foreground tracking-tight">{session.title}</span>
          </div>
          <ParticipantsBar participants={participants} />
        </div>
      </header>

      {/* Board columns */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
      </main>

      {showModal && <JoinModal onJoin={handleJoin} />}
    </div>
  );
}
