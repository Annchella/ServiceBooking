import { useNavigate } from "react-router-dom";

export default function Hero({ filters, updateFilter, services, FALLBACK_SERVICES }) {
  const navigate = useNavigate();

  const handleSearch = () => {
    navigate(`/providers?service=${encodeURIComponent(filters.service)}&location=${encodeURIComponent(filters.location)}`);
  };

  return (
    <div className="hero-wrapper">
      <img 
        src="/hero_service_premium.png" 
        alt="Premium Service Hero" 
        className="hero-bg-img" 
      />
      <div className="hero-overlay"></div>
      <div className="hero-main-content">
       
        <h1 className="animate-slide">Expert Care for <br />Your Home.</h1>
        <p className="animate-slide" style={{ animationDelay: "0.1s" }}>
          Book verified professionals for cleaning, repair, and maintenance. 
          Quality guaranteed, every single time.
        </p>
        
        <div className="hero-search-container animate-slide" style={{ animationDelay: "0.2s" }}>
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

        
      </div>
    </div>
  );
}
