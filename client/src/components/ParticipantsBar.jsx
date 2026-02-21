export default function ParticipantsBar({ participants }) {
  if (participants.length === 0) return null;
  return (
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      {participants.map((name) => (
        <span key={name} style={{ background: '#e0e0e0', borderRadius: '999px', padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
          {name}
        </span>
      ))}
    </div>
  );
}
