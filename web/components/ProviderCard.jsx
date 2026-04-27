import { Link } from "react-router-dom";
import { formatCurrency } from "../lib/format";

export default function ProviderCard({ provider }) {
  return (
    <article className="provider-card glass animate-scale">
      <div className="provider-top">
        <div className="provider-main-info">
          <div className="provider-avatar">
            {provider.name.charAt(0)}
          </div>
          <div className="provider-title-group">
            <h3>{provider.name}</h3>
            <div className="chip-row">
              <span className="chip chip-service">{provider.service}</span>
              <span className={`chip ${provider.availableNow ? "chip-success" : "chip-warning"}`}>
                {provider.availableNow ? "● Available" : "○ Busy"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="provider-desc">{provider.description}</p>

      <div className="metric-grid metric-grid-three">
        <div className="metric-tile">
          <span>⭐ Rating</span>
          <strong>{provider.rating}</strong>
        </div>
        <div className="metric-tile">
          <span>📍 Distance</span>
          <strong>{provider.distanceKm} km</strong>
        </div>
        <div className="metric-tile">
          <span>⏱️ ETA</span>
          <strong>{provider.etaMinutes}m</strong>
        </div>
      </div>

      <div className="provider-footer">
        <div className="price-stack">
          <span className="price-label">Starts from</span>
          <strong className="price-value">{formatCurrency(provider.price)}</strong>
        </div>
        <Link className="btn btn-primary" to={`/provider/${provider._id}`}>
          View Details
        </Link>
      </div>
    </article>
  );
}
