export default function ParticipantsBar({ participants }) {
  if (participants.length === 0) return null;
  return (
    <div className="participants">
      {participants.map((name) => (
        <span key={name} className="participant-pill">
          <span className="participant-dot" />
          {name}
        </span>
      ))}
    </div>
  );
}
