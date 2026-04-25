import { Link } from "react-router-dom";
import { formatCurrency } from "../lib/format";

export default function ProviderCard({ provider }) {
  return (
    <article className="provider-card">
      <div className="provider-top">
        <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
          <div className="provider-avatar">
            {provider.name.charAt(0)}
          </div>
          <div>
            <h3>{provider.name}</h3>
            <span className="chip chip-service">{provider.service}</span>
          </div>
        </div>
        <span className={`chip ${provider.availableNow ? "chip-success" : "chip-warning"}`}>
          {provider.availableNow ? "Available Now" : "Later Today"}
        </span>
      </div>

      <p>{provider.description}</p>

      <div className="metric-grid metric-grid-three">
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
      </div>

      <div className="provider-footer">
        <div className="price-stack">
          <span>Starting at</span>
          <strong>{formatCurrency(provider.price)}</strong>
        </div>
        <Link className="btn btn-primary" to={`/provider/${provider._id}`}>
          View & Book
        </Link>
      </div>
    </article>
  );
}
