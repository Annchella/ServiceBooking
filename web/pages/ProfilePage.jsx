import { useEffect, useState } from "react";
import Notice from "../components/Notice";
import { useAuth } from "../context/AuthContext";
import { Api } from "../lib/api";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    location: user?.location || ""
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Api.getBookings({})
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
  }, []);

  function updateField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function handleSave() {
    setNotice(null);
    try {
      await Api.updateProfile(form);
      await refreshUser();
      setEditing(false);
      setNotice({ tone: "success", message: "Profile updated successfully!" });
    } catch (error) {
      setNotice({ tone: "danger", message: error.message });
    }
  }

  function statusTone(status) {
    if (status === "Confirmed") return "success";
    if (status === "Completed") return "info";
    if (status === "Cancelled") return "danger";
    return "warning";
  }

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === "Confirmed").length,
    completed: bookings.filter(b => b.status === "Completed").length,
    cancelled: bookings.filter(b => b.status === "Cancelled").length
  };

  return (
    <section className="profile-layout animate-slide">
      <Notice
        tone={notice?.tone || "info"}
        message={notice?.message}
        onDismiss={() => setNotice(null)}
      />

      <div className="profile-grid">
        <article className="panel-card profile-card glass">
          <div className="profile-header">
            <div className="profile-avatar">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="profile-info">
              <h1>{user?.name}</h1>
              <p className="muted-text">{user?.email}</p>
            </div>
            <button 
              className={`btn btn-small ${editing ? 'btn-primary' : 'btn-secondary'}`} 
              onClick={() => editing ? handleSave() : setEditing(true)}
            >
              {editing ? "Save Profile" : "Edit Profile"}
            </button>
          </div>

          <div className="profile-fields">
            <div className="field-group">
              <label className="field-label">Full Name</label>
              {editing ? (
                <input
                  className="field-input"
                  value={form.name}
                  onChange={e => updateField("name", e.target.value)}
                  placeholder="Your full name"
                />
              ) : (
                <p className="field-value">{user?.name}</p>
              )}
            </div>

            <div className="field-group">
              <label className="field-label">Email Address</label>
              <p className="field-value disabled">{user?.email}</p>
            </div>

            <div className="field-group">
              <label className="field-label">Phone Number</label>
              {editing ? (
                <input
                  className="field-input"
                  value={form.phone}
                  onChange={e => updateField("phone", e.target.value)}
                  placeholder="e.g. +1 234 567 890"
                />
              ) : (
                <p className="field-value">{user?.phone || "Not set"}</p>
              )}
            </div>

            <div className="field-group">
              <label className="field-label">Default Locality</label>
              {editing ? (
                <input
                  className="field-input"
                  value={form.location}
                  onChange={e => updateField("location", e.target.value)}
                  placeholder="e.g. Downtown"
                />
              ) : (
                <p className="field-value">{user?.location || "Not set"}</p>
              )}
            </div>
          </div>
        </article>

        <article className="panel-card glass">
          <div className="panel-head">
            <h2>Activity Stats</h2>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-number">{stats.total}</span>
              <span className="stat-label">Bookings</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.confirmed}</span>
              <span className="stat-label">Upcoming</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.completed}</span>
              <span className="stat-label">Completed</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{stats.cancelled}</span>
              <span className="stat-label">Cancelled</span>
            </div>
          </div>
        </article>

        <article className="panel-card glass">
          <div className="panel-head">
            <h2>Recent History</h2>
          </div>

          {loading ? (
            <div className="activity-list skeleton-list">
              {[1, 2, 3].map(i => <div key={i} className="activity-item skeleton" style={{ height: '60px' }}></div>)}
            </div>
          ) : bookings.length > 0 ? (
            <div className="activity-list">
              {bookings.slice(0, 5).map(booking => (
                <div key={booking._id} className="activity-item">
                  <div className="activity-icon">
                    {booking.status === "Completed" ? "✓" : booking.status === "Cancelled" ? "✕" : "⟳"}
                  </div>
                  <div className="activity-content">
                    <strong>{booking.providerName}</strong>
                    <span className="muted-text">{booking.service} • {booking.scheduleDate}</span>
                  </div>
                  <span className={`chip chip-${statusTone(booking.status)}`}>
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="muted-text">No booking history yet.</p>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}