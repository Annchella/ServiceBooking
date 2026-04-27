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
    <section className="services-page animate-fade">
      <Notice
        tone={notice?.tone || "info"}
        message={notice?.message}
        onDismiss={() => setNotice(null)}
      />

      <div className="page-header reveal">
        <h1 className="display-text">Our Expertise</h1>
        <p className="lead-text">Professional home services tailored to your needs</p>
      </div>

      {loading ? (
        <div className="service-grid">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="service-card skeleton" style={{ height: "240px" }}></div>
          ))}
        </div>
      ) : services.length > 0 ? (
        <div className="service-grid">
          {services.map((service, index) => (
            <Link 
              key={service} 
              to={`/providers?service=${encodeURIComponent(service)}`}
              className="service-card glass animate-slide"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="service-icon">
                {getIcon(service)}
              </div>
              <div className="service-content">
                <h3>{service}</h3>
                <p>{getDescription(service)}</p>
              </div>
              <div className="service-footer">
                <span className="text-link">Explore Providers →</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <article className="empty-state glass">
          <p>No services available at the moment.</p>
        </article>
      )}

      <div className="cta-banner glass animate-scale">
        <div className="cta-content">
          <h2>Need Custom Assistance?</h2>
          <p>Our specialists are ready to help you with any custom request.</p>
        </div>
        <button className="btn btn-primary" onClick={() => window.open('tel:+1234567890')}>
          📞 Contact Support
        </button>
      </div>
    </section>
  );
}