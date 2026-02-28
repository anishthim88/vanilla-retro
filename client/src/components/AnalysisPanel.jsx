export default function AnalysisPanel({ state, text, onClose }) {
  function handleCopy() {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4">
      <div
        className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
        onClick={state === 'done' ? onClose : undefined}
        role={state === 'done' ? 'button' : undefined}
        tabIndex={state === 'done' ? 0 : undefined}
        aria-label={state === 'done' ? 'Close analysis panel' : undefined}
        onKeyDown={state === 'done' ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClose(); } : undefined}
      />
      <div className="relative z-10 w-full max-w-3xl animate-scale-in">
        <div className="rounded-2xl border border-border/50 bg-card/95 p-8 shadow-modal backdrop-blur-xl">
          {state === 'loading' && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-muted-foreground">✨ Analysing your retro…</p>
              <div className="animate-shimmer h-3 rounded-full" />
              <div className="animate-shimmer h-3 w-3/4 rounded-full" />
              <div className="animate-shimmer h-3 w-1/2 rounded-full" />
            </div>
          )}

          {state === 'error' && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-destructive">Analysis failed. Please try again.</p>
              <button
                onClick={onClose}
                className="rounded-xl border border-border/60 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent transition-all press-scale"
              >
                Dismiss
              </button>
            </div>
          )}

          {(state === 'streaming' || state === 'done') && (
            <>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {text}
                {state === 'streaming' && <span className="animate-pulse">▌</span>}
              </div>
              {state === 'done' && (
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={handleCopy}
                    className="rounded-xl gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground press-scale shadow-glow-primary transition-all"
                  >
                    Copy summary
                  </button>
                  <button
                    onClick={onClose}
                    className="rounded-xl border border-border/60 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent transition-all press-scale"
                  >
                    Back to board
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
