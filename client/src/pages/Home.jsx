import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const body = title.trim() ? { title: title.trim() } : {};
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const session = await res.json();
      navigate(`/board/${session.id}`);
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="home">
      <div className="home-card">
        <h1>Retrospective Board</h1>
        <p className="home-subtitle">Mad · Sad · Glad</p>
        <form onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="Retro title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating…' : 'Start a Retro'}
          </button>
        </form>
      </div>
    </div>
  );
}
