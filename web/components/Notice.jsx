export default function Notice({ tone = "info", message, onDismiss }) {
  if (!message) return null;

  return (
    <div className={`notice notice-${tone}`}>
      <span>{message}</span>
      {onDismiss ? (
        <button type="button" className="btn btn-ghost btn-small" onClick={onDismiss}>
          Dismiss
        </button>
      ) : null}
    </div>
  );
}
