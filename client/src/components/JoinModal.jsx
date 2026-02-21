import { useState } from 'react';

export default function JoinModal({ onJoin }) {
  const [name, setName] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (name.trim()) onJoin(name.trim());
  }

  return (
    <div className="modal-overlay">
      <div className="modal-panel">
        <h2>Join the Retro</h2>
        <p className="modal-subtitle">Enter your name to continue</p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn-primary" disabled={!name.trim()}>Join</button>
        </form>
      </div>
    </div>
  );
}
