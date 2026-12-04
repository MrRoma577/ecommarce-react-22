import "./EmptyState.css";

export default function EmptyState({
  icon = "📦",
  title = "Nothing here yet",
  message = "Try a different filter or come back later.",
  action = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        {icon}
      </div>
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__message">{message}</p>
      {action}
    </div>
  );
}