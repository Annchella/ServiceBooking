import { useNavigate } from "react-router-dom";

export default function Hero({ filters, updateFilter, services, FALLBACK_SERVICES }) {
  const navigate = useNavigate();

  const handleSearch = () => {
    navigate(`/providers?service=${encodeURIComponent(filters.service)}&location=${encodeURIComponent(filters.location)}`);
  };

  return (
    <div className="hero-wrapper">
      <img 
        src="/C:/Users/ASUS/.gemini/antigravity/brain/67b25f74-37ac-45f2-b2b8-32cad99f101f/premium_hero_service_v2_1777285136414.png" 
        alt="Premium Service Hero" 
        className="hero-bg-img" 
      />
      <div className="hero-overlay"></div>
      <div className="hero-main-content">
        <div className="hero-badge animate-fade">✨ Top Rated Professionals in Your Area</div>
        <h1 className="animate-slide-up">Expert Care for <br />Your Home.</h1>
        <p className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
          Book verified professionals for cleaning, repair, and maintenance. 
          Quality guaranteed, every single time.
        </p>
        
        <div className="hero-search-container animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <div className="hero-search-float">
            <div className="search-group">
              <span className="search-icon">📍</span>
              <input
                type="text"
                value={filters.location}
                onChange={event => updateFilter("location", event.target.value)}
                placeholder="Where are you?"
              />
            </div>
            <div className="search-divider"></div>
            <div className="search-group">
              <span className="search-icon">🛠️</span>
              <select
                value={filters.service}
                onChange={event => updateFilter("service", event.target.value)}
              >
                {(services.length ? services : FALLBACK_SERVICES).map(service => (
                  <option value={service} key={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary btn-search" onClick={handleSearch}>
              Find Expert
            </button>
          </div>
        </div>

        <div className="hero-trust-indicators animate-fade" style={{ animationDelay: "0.4s" }}>
          <div className="trust-item">
            <span className="trust-icon">🛡️</span>
            <span>Vetted Pro's</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">⚡</span>
            <span>Fast Response</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">⭐</span>
            <span>4.9/5 Rating</span>
          </div>
        </div>
      </div>
    </div>
  );
}
