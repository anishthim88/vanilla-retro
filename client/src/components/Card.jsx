export default function Card({ card, isOwn, onDelete }) {
  return (
    <div style={{ background: '#f9f9f9', border: '1px solid #ddd', borderRadius: '6px', padding: '0.75rem', marginBottom: '0.5rem' }}>
      <p style={{ margin: '0 0 0.5rem' }}>{card.content}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <small style={{ color: '#888' }}>{card.author}</small>
        {isOwn && (
          <button onClick={onDelete} style={{ fontSize: '0.75rem', color: '#c00', background: 'none', border: 'none', cursor: 'pointer' }}>
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
