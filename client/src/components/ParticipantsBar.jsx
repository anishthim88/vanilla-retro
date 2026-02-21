import { getParticipantColor } from '../lib/retro';

export default function ParticipantsBar({ participants }) {
  if (participants.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {participants.map((name, i) => (
        <div
          key={name}
          className="flex items-center gap-1.5 rounded-full border border-border/60 bg-card/80 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm transition-all duration-200 hover:shadow-card"
        >
          <span
            className="inline-block h-2 w-2 rounded-full ring-2 ring-offset-1 ring-offset-card"
            style={{
              backgroundColor: getParticipantColor(i),
              boxShadow: `0 0 6px ${getParticipantColor(i)}40`,
            }}
          />
          {name}
        </div>
      ))}
    </div>
  );
}
