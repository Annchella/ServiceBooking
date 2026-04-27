import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Notice from "../components/Notice";
import { Api } from "../lib/api";

const serviceIcons = {
  "Electrician": "⚡",
  "Plumber": "🔧",
  "Cleaning": "🧹",
  "AC Repair": "❄️",
  "Carpenter": "🪵",
  "Painter": "🎨",
  "Default": "🔨"
};

const serviceDescriptions = {
  "Electrician": "Wiring, switchboard repair, fan installation",
  "Plumber": "Leak repairs, pipe fitting, drain cleaning",
  "Cleaning": "Deep cleaning, sanitization, move-in/out",
  "AC Repair": "AC servicing, gas refill, filter cleaning",
  "Carpenter": "Furniture repair, shelf installation",
  "Painter": "Interior/exterior painting, touch-ups"
};

export default function ServicesPage() {
  const [notice, setNotice] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Api.getServices()
      .then(data => {
        if (cancelled) return;
        setServices(data.services || []);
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

  function getIcon(service) {
    return serviceIcons[service] || serviceIcons.Default;
  }

  function getDescription(service) {
    return serviceDescriptions[service] || "Professional home services";
  }

  return (
    <section className="services-layout animate-fade" style={{ padding: "40px 0" }}>
      <Notice
        tone={notice?.tone || "info"}
        message={notice?.message}
        onDismiss={() => setNotice(null)}
      />

      <div className="section-head" style={{ marginBottom: "60px" }}>
        <h1 style={{ fontSize: "3.5rem" }}>Our Expertise</h1>
        <p>Professional home services tailored to your needs</p>
      </div>

      {loading ? (
        <article className="empty-state glass" style={{ minHeight: "300px" }}>
          <div className="spinner"></div>
          <p>Loading our catalog...</p>
        </article>
      ) : services.length > 0 ? (
        <div className="category-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "32px" }}>
          {services.map(service => (
            <Link 
              key={service} 
              to={`/providers?service=${encodeURIComponent(service)}`}
              className="feature-item animate-scale"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="feature-icon" style={{ fontSize: "2rem" }}>
                {getIcon(service)}
              </div>
              <h4 style={{ fontSize: "1.5rem", marginBottom: "8px" }}>{service}</h4>
              <p style={{ marginBottom: "20px" }}>{getDescription(service)}</p>
              <span className="btn btn-ghost btn-small btn-block">
                View Providers
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <article className="empty-state glass">
          <p>No services available at the moment.</p>
        </article>
      )}

      <div className="trust-banner" style={{ marginTop: "100px" }}>
        <h2>Need Custom Assistance?</h2>
        <p>Our specialists are ready to help you with any custom request.</p>
        <div style={{ marginTop: "32px" }}>
          <button className="btn btn-secondary btn-lg" onClick={() => window.open('tel:+1234567890')}>
            📞 Call Support
          </button>
        </div>
      </div>
    </section>
  );
}