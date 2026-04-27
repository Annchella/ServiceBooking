export default function Notice({ tone = "info", message, onDismiss }) {
  if (!message) return null;

  return (
    <div className={`notice notice-${tone} glass animate-slide`}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <span className="notice-icon">
          {tone === "danger" ? "🚨" : tone === "success" ? "✅" : "ℹ️"}
        </span>
        <span>{message}</span>
      </div>
      {onDismiss ? (
        <button type="button" className="btn btn-ghost btn-small" onClick={onDismiss} style={{ padding: "4px 8px", minHeight: "auto" }}>
          ✕
        </button>
      ) : null}
    </div>
  );
}
