export default function Card({ card, isOwn, onDelete }) {
  return (
    <div className="card">
      <p className="card-content">{card.content}</p>
      <div className="card-footer">
        <span className="card-author">{card.author}</span>
        {card.owner && <span className="owner-tag">{card.owner}</span>}
        {isOwn && (
          <button className="btn-danger" onClick={onDelete}>Delete</button>
        )}
      </div>
    </div>
  );
}
