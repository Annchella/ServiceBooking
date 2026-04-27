import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Notice from "../components/Notice";
import { useAuth } from "../context/AuthContext";
import { Api } from "../lib/api";
import { formatCurrency } from "../lib/format";

export default function ProviderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [notice, setNotice] = useState(null);
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    address: "",
    scheduleDate: new Date().toISOString().slice(0, 10),
    scheduleSlot: "",
    workerName: "",
    notes: ""
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Api.getProvider(id)
      .then(data => {
        if (cancelled) return;
        setProvider(data.provider);
      })
      .catch(error => {
        if (cancelled) return;
        setNotice({ tone: "danger", message: error.message });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  function updateField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!provider) return;

    if (!form.address || !form.scheduleDate || !form.scheduleSlot) {
      setNotice({ tone: "warning", message: "Address, date, and slot are required." });
      return;
    }

    if (!isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent(`/provider/${id}`)}`);
      return;
    }

    setSubmitting(true);
    setNotice(null);
    try {
      await Api.createBooking({
        providerId: provider._id,
        address: form.address.trim(),
        scheduleDate: form.scheduleDate,
        scheduleSlot: form.scheduleSlot,
        workerName: form.workerName,
        notes: form.notes.trim()
      });
      setNotice({ tone: "success", message: "Booking confirmed. Redirecting to bookings..." });
      setTimeout(() => navigate("/bookings"), 700);
    } catch (error) {
      setNotice({ tone: "danger", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <article className="empty-state" style={{ marginTop: 14 }}>Loading provider details...</article>;
  }

  if (!provider) {
    return <article className="empty-state" style={{ marginTop: 14 }}>Provider not found.</article>;
  }

  return (
    <section className="provider-layout animate-fade">
      <Notice
        tone={notice?.tone || "info"}
        message={notice?.message}
        onDismiss={() => setNotice(null)}
      />

      <div className="provider-split">
        <div className="provider-details-column">
          <article className="panel-card glass animate-slide">
            <div className="panel-head">
              <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
                <div className="provider-avatar" style={{ width: 80, height: 80, fontSize: "2.5rem", borderRadius: "20px" }}>
                  {provider.name.charAt(0)}
                </div>
                <div>
                  <h1 style={{ fontSize: "2.5rem", margin: 0, lineHeight: 1.1 }}>{provider.name}</h1>
                  <div style={{ marginTop: 12, display: "flex", gap: "10px" }}>
                    <span className="chip chip-service">{provider.service}</span>
                    <span className={`chip ${provider.availableNow ? "chip-success" : "chip-warning"}`}>
                      {provider.availableNow ? "● Available Now" : "○ Busy"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p style={{ fontSize: "1.1rem", lineHeight: 1.7, color: "var(--ink-muted)", margin: "32px 0" }}>
              {provider.description}
            </p>

            <div className="metric-grid metric-grid-three">
              <div className="metric-tile">
                <span>⭐ Rating</span>
                <strong>{provider.rating} / 5</strong>
              </div>
              <div className="metric-tile">
                <span>📍 Distance</span>
                <strong>{provider.distanceKm} km</strong>
              </div>
              <div className="metric-tile">
                <span>⏱️ Response</span>
                <strong>{provider.etaMinutes} min</strong>
              </div>
              <div className="metric-tile">
                <span>📅 Experience</span>
                <strong>{provider.experienceYears} Years</strong>
              </div>
              <div className="metric-tile">
                <span>✅ Completed</span>
                <strong>{provider.jobsCompleted}+ Jobs</strong>
              </div>
              <div className="metric-tile">
                <span>👥 Team Size</span>
                <strong>{provider.workers?.length || 1} Pro's</strong>
              </div>
            </div>

            <div className="price-banner glass" style={{ marginTop: "40px", padding: "24px", borderRadius: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span style={{ display: "block", color: "var(--ink-muted)", fontSize: "0.9rem" }}>Base Service Rate</span>
                <strong style={{ fontSize: "2rem", color: "var(--brand)" }}>{formatCurrency(provider.price)}</strong>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{ display: "block", color: "var(--success)", fontWeight: 700 }}>✓ Best Price Guarantee</span>
                <span style={{ fontSize: "0.8rem", opacity: 0.6 }}>No hidden cancellation fees</span>
              </div>
            </div>
          </article>
        </div>

        <div className="booking-column">
          <article className="panel-card glass animate-slide" style={{ position: "sticky", top: "100px" }}>
            <div className="panel-head" style={{ marginBottom: "32px" }}>
              <h2 style={{ fontSize: "1.5rem" }}>Secure Booking</h2>
              {!isAuthenticated && (
                <Link className="btn btn-ghost btn-small" to={`/login?next=${encodeURIComponent(`/provider/${id}`)}`}>
                  Sign in to save 10%
                </Link>
              )}
            </div>

            <form className="booking-form" onSubmit={handleSubmit}>
              <div style={{ marginBottom: "20px" }}>
                <label className="field-label" htmlFor="address">Service Address</label>
                <textarea
                  id="address"
                  className="field-input field-textarea"
                  value={form.address}
                  onChange={event => updateField("address", event.target.value)}
                  placeholder="Where should we send the professional?"
                  style={{ minHeight: "100px" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
                <div>
                  <label className="field-label" htmlFor="scheduleDate">Service Date</label>
                  <input
                    id="scheduleDate"
                    className="field-input"
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={form.scheduleDate}
                    onChange={event => updateField("scheduleDate", event.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="scheduleSlot">Time Slot</label>
                  <select
                    id="scheduleSlot"
                    className="field-input"
                    value={form.scheduleSlot}
                    onChange={event => updateField("scheduleSlot", event.target.value)}
                  >
                    <option value="">Select Slot</option>
                    <option value="Morning">Morning (8-12)</option>
                    <option value="Afternoon">Afternoon (12-4)</option>
                    <option value="Evening">Evening (4-8)</option>
                  </select>
                </div>
              </div>

              {provider.workers?.length > 0 && (
                <div style={{ marginBottom: "20px" }}>
                  <label className="field-label" htmlFor="workerName">Preferred Professional (Optional)</label>
                  <select
                    id="workerName"
                    className="field-input"
                    value={form.workerName}
                    onChange={event => updateField("workerName", event.target.value)}
                  >
                    <option value="">Any Professional</option>
                    {provider.workers.map(worker => (
                      <option key={worker} value={worker}>{worker}</option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ marginBottom: "24px" }}>
                <label className="field-label" htmlFor="notes">Additional Notes</label>
                <textarea
                  id="notes"
                  className="field-input field-textarea"
                  value={form.notes}
                  onChange={event => updateField("notes", event.target.value)}
                  placeholder="Any specific instructions for the professional?"
                  style={{ minHeight: "80px" }}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" style={{ height: "60px", fontSize: "1.1rem" }} disabled={submitting}>
                {submitting ? (
                  <><div className="spinner" style={{ width: "20px", height: "20px", margin: "0 10px 0 0" }}></div> Securing Booking...</>
                ) : "Book This Professional"}
              </button>
              
              <p style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "16px" }}>
                🔒 Secure 256-bit SSL Encrypted Booking
              </p>
            </form>
          </article>
        </div>
      </div>
    </section>
  );
}
