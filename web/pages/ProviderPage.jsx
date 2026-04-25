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
    <section className="provider-layout">
      <Notice
        tone={notice?.tone || "info"}
        message={notice?.message}
        onDismiss={() => setNotice(null)}
      />

      <div className="provider-split">
        <article className="panel-card">
          <div className="panel-head">
            <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
              <div className="provider-avatar" style={{ width: 64, height: 64, fontSize: "2rem" }}>
                {provider.name.charAt(0)}
              </div>
              <div>
                <h2 style={{ fontSize: "1.8rem", margin: 0 }}>{provider.name}</h2>
                <div style={{ marginTop: 8 }}>
                  <span className={`chip ${provider.availableNow ? "chip-success" : "chip-warning"}`}>
                    {provider.availableNow ? "Available Now" : "Later Today"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="muted-text">{provider.description}</p>

          <div className="metric-grid metric-grid-three">
            <div className="metric-tile">
              <span>Service</span>
              <strong>{provider.service}</strong>
            </div>
            <div className="metric-tile">
              <span>Rating</span>
              <strong>{provider.rating} / 5</strong>
            </div>
            <div className="metric-tile">
              <span>Distance</span>
              <strong>{provider.distanceKm} km</strong>
            </div>
            <div className="metric-tile">
              <span>ETA</span>
              <strong>{provider.etaMinutes} min</strong>
            </div>
            <div className="metric-tile">
              <span>Experience</span>
              <strong>{provider.experienceYears} years</strong>
            </div>
            <div className="metric-tile">
              <span>Jobs Completed</span>
              <strong>{provider.jobsCompleted}</strong>
            </div>
          </div>

          <div className="price-banner">
            <span>Starting price</span>
            <strong>{formatCurrency(provider.price)}</strong>
          </div>
        </article>

        <article className="panel-card">
          <div className="panel-head">
            <h2>Confirm Booking</h2>
            {!isAuthenticated ? (
              <Link className="btn btn-secondary btn-small" to={`/login?next=${encodeURIComponent(`/provider/${id}`)}`}>
                Login
              </Link>
            ) : null}
          </div>

          <form className="booking-form" onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="address">
              Service Address
            </label>
            <textarea
              id="address"
              className="field-input field-textarea"
              value={form.address}
              onChange={event => updateField("address", event.target.value)}
              placeholder="House/Flat number, street, landmark"
            />

            <label className="field-label" htmlFor="scheduleDate">
              Preferred Date
            </label>
            <input
              id="scheduleDate"
              className="field-input"
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={form.scheduleDate}
              onChange={event => updateField("scheduleDate", event.target.value)}
            />

            <label className="field-label" htmlFor="scheduleSlot">
              Preferred Time Slot
            </label>
            <select
              id="scheduleSlot"
              className="field-input"
              value={form.scheduleSlot}
              onChange={event => updateField("scheduleSlot", event.target.value)}
            >
              <option value="">Select slot</option>
              <option value="08:00 - 10:00">08:00 - 10:00</option>
              <option value="10:00 - 12:00">10:00 - 12:00</option>
              <option value="12:00 - 14:00">12:00 - 14:00</option>
              <option value="14:00 - 16:00">14:00 - 16:00</option>
              <option value="16:00 - 18:00">16:00 - 18:00</option>
              <option value="18:00 - 20:00">18:00 - 20:00</option>
            </select>

            <label className="field-label" htmlFor="notes">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              className="field-input field-textarea"
              value={form.notes}
              onChange={event => updateField("notes", event.target.value)}
              placeholder="Issue details or instructions"
            />

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? "Confirming..." : "Confirm Booking"}
            </button>
          </form>
        </article>
      </div>
    </section>
  );
}
