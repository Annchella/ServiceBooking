import { useEffect, useState } from "react";
import Notice from "../components/Notice";
import { Api } from "../lib/api";
import { formatCurrency, formatDateTime, statusTone } from "../lib/format";

export default function BookingsPage() {
  const [notice, setNotice] = useState(null);
  const [status, setStatus] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotice(null);

    Api.getBookings(status ? { status } : {})
      .then(data => {
        if (cancelled) return;
        setBookings(data.bookings || []);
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
  }, [status]);

  return (
    <section className="bookings-layout animate-slide">
      <article className="panel-card glass">
        <div className="panel-head">
          <h1 className="h2">My Bookings</h1>
          <div className="filter-group">
            <select className="field-input compact-select" value={status} onChange={e => setStatus(e.target.value)}>
              <option value="">All Status</option>
              <option value="Confirmed">Confirmed</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <Notice
          tone={notice?.tone || "info"}
          message={notice?.message}
          onDismiss={() => setNotice(null)}
        />

        {loading ? (
          <article className="empty-state">Loading bookings...</article>
        ) : bookings.length ? (
          <div className="booking-grid">
            {bookings.map((booking, index) => (
              <article className="booking-card animate-slide" key={booking._id} style={{ animationDelay: `${index * 0.05}s` }}>
                <div className="booking-header">
                  <div className="booking-title">
                    <h3>{booking.providerName}</h3>
                    <span className="chip chip-service">{booking.service}</span>
                  </div>
                  <span className={`chip chip-${statusTone(booking.status)}`}>{booking.status}</span>
                </div>

                <div className="metric-grid">
                  <div className="metric-tile">
                    <span>📅 Schedule</span>
                    <strong>{booking.scheduleDate}</strong>
                    <p className="muted-text">{booking.scheduleSlot}</p>
                  </div>
                  <div className="metric-tile">
                    <span>💳 Payment</span>
                    <strong>{formatCurrency(booking.totalPrice)}</strong>
                    <p className="muted-text">Booked on {formatDateTime(booking.createdAt)}</p>
                  </div>
                  <div className="metric-tile">
                    <span>📍 Address</span>
                    <strong>{booking.address}</strong>
                  </div>
                </div>

                <div className="booking-footer">
                  {booking.workerName && (
                    <div className="worker-badge">
                      <span className="worker-icon">👷</span>
                      <span>Assigned: <strong>{booking.workerName}</strong></span>
                    </div>
                  )}
                  {booking.notes && (
                    <div className="notes-box">
                      <span className="muted-text">Notes:</span>
                      <p>{booking.notes}</p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <article className="empty-state">No bookings found for the selected status.</article>
        )}
      </article>
    </section>
  );
}
