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
    <section className="bookings-layout">
      <article className="panel-card">
        <div className="panel-head">
          <h2>My Bookings</h2>
          <select className="field-input compact-select" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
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
            {bookings.map(booking => (
              <article className="booking-card" key={booking._id}>
                <div className="booking-header">
                  <div>
                    <h3>{booking.providerName}</h3>
                    <p>{booking.service}</p>
                  </div>
                  <span className={`chip chip-${statusTone(booking.status)}`}>{booking.status}</span>
                </div>

                <div className="metric-grid metric-grid-three">
                  <div className="metric-tile">
                    <span>Schedule</span>
                    <strong>{booking.scheduleDate}</strong>
                    <span>{booking.scheduleSlot}</span>
                  </div>
                  <div className="metric-tile">
                    <span>Total Price</span>
                    <strong>{formatCurrency(booking.totalPrice)}</strong>
                    <span>{formatDateTime(booking.createdAt)}</span>
                  </div>
                  <div className="metric-tile">
                    <span>Address</span>
                    <strong>{booking.address}</strong>
                  </div>
                </div>

                {booking.workerName && (
                  <div className="worker-badge">
                    <span className="worker-icon">👷</span>
                    <span>Worker: <strong>{booking.workerName}</strong></span>
                  </div>
                )}

                {booking.notes ? <p className="muted-text">Notes: {booking.notes}</p> : null}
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
