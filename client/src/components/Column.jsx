import { useState } from 'react';
import Card from './Card';

const COLUMN_LABELS = { mad: '😤 Mad', sad: '😢 Sad', glad: '😊 Glad', action: '✅ Action Items' };

export default function Column({ name, cards, currentUser, onAddCard, onDeleteCard }) {
  const [text, setText] = useState('');
  const [owner, setOwner] = useState('');
  const [adding, setAdding] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (text.trim()) {
      onAddCard(text.trim(), owner.trim());
      setText('');
      setOwner('');
      setAdding(false);
    }
  }

  return (
    <div className="column">
      <div className="column-header">
        <h2>{COLUMN_LABELS[name]}</h2>
        <span className="column-count">{cards.length}</span>
      </div>
      <div className="column-cards">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            isOwn={card.author === currentUser}
            onDelete={() => onDeleteCard(card.id)}
          />
        ))}
      </div>
      {adding ? (
        <form className="add-card-form" onSubmit={handleSubmit}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's on your mind?"
            autoFocus
          />
          {name === 'action' && (
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Owner (optional)"
            />
          )}
          <div className="add-card-actions">
            <button type="submit" className="btn-primary">Add</button>
            <button type="button" className="btn-ghost" onClick={() => { setText(''); setOwner(''); setAdding(false); }}>Cancel</button>
          </div>
        </form>
      ) : (
        <button className="btn-ghost" onClick={() => setAdding(true)}>+ Add card</button>
      )}
    </div>
  );
}
