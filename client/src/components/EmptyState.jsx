export default function EmptyState({ title, description }) {
  return (
    <div className="empty-state card">
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
    </div>
  );
}
