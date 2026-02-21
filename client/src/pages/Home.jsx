import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const body = title.trim() ? { title: title.trim() } : {};
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok === false) throw new Error('Failed to create session');
      const session = await res.json();
      navigate(`/board/${session.id}`);
    } catch {
      setError('Could not create session. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(135deg, hsl(350 89% 60% / 0.04) 0%, hsl(245 72% 59% / 0.06) 35%, hsl(199 89% 48% / 0.04) 65%, hsl(152 76% 44% / 0.04) 100%)' }}
      />
      <div className="absolute inset-0 bg-dot-pattern opacity-30" />

      <div className="relative z-10 w-full max-w-md px-4 animate-fade-in">
        <div className="rounded-2xl border border-border/60 bg-card/80 p-10 shadow-column backdrop-blur-xl">
          <div className="mb-6 flex justify-center gap-3 text-2xl animate-float">
            <span>😤</span><span>😢</span><span>😊</span><span>✅</span>
          </div>
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-black tracking-tight text-foreground">Retro Board</h1>
            <p className="mt-3 text-sm font-medium tracking-widest uppercase text-muted-foreground">
              Mad · Sad · Glad · Action Items
            </p>
          </div>
          <form onSubmit={handleCreate} className="space-y-3">
            <label htmlFor="retro-title" className="sr-only">Retro title</label>
            <input
              id="retro-title"
              type="text"
              placeholder="Retro title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-input/80 bg-background/60 px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/30 transition-all backdrop-blur-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="group w-full rounded-xl gradient-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground press-scale shadow-glow-primary hover:shadow-[0_0_40px_-5px_hsl(245_72%_59%_/_0.5)] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating…' : (
                <>Start a Retro <span className="ml-1 inline-block transition-transform group-hover:translate-x-1">→</span></>
              )}
            </button>
            {error && <p role="alert" className="mt-2 text-sm text-destructive text-center">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
