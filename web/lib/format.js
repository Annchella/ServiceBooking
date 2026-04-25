export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return "-";
  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

export function statusTone(status) {
  const key = String(status || "").toLowerCase();
  if (key === "confirmed") return "success";
  if (key === "in progress") return "info";
  if (key === "completed") return "neutral";
  if (key === "cancelled") return "danger";
  return "neutral";
}
