import { useState } from 'react';
import Card from './Card';

const COLUMN_LABELS = { mad: '😤 Mad', sad: '😢 Sad', glad: '😊 Glad' };

export default function Column({ name, cards, currentUser, onAddCard, onDeleteCard }) {
  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (text.trim()) {
      onAddCard(text.trim());
      setText('');
      setAdding(false);
    }
  }

  return (
    <div style={{ flex: 1, minWidth: '260px' }}>
      <h2>{COLUMN_LABELS[name]} ({cards.length})</h2>
      {cards.map((card) => (
        <Card
          key={card.id}
          card={card}
          isOwn={card.author === currentUser}
          onDelete={() => onDeleteCard(card.id)}
        />
      ))}
      {adding ? (
        <form onSubmit={handleSubmit}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's on your mind?"
            autoFocus
            style={{ display: 'block', width: '100%', marginBottom: '0.5rem' }}
          />
          <button type="submit">Add</button>
          <button type="button" onClick={() => setAdding(false)} style={{ marginLeft: '0.5rem' }}>Cancel</button>
        </form>
      ) : (
        <button onClick={() => setAdding(true)}>+ Add card</button>
      )}
    </div>
  );
}
