import { useEffect, useMemo, useState } from "react";
import { Api } from "../lib/api";
import Notice from "../components/Notice";
import ProviderCard from "../components/ProviderCard";

const FALLBACK_SERVICES = ["Electrician", "Plumber", "Cleaning", "AC Repair", "Carpenter", "Painter"];

export default function HomePage() {
  const [notice, setNotice] = useState(null);
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });
  const [filters, setFilters] = useState({
    location: "",
    service: "",
    sortBy: "distance",
    availableNow: false,
    page: 1,
    limit: 8
  });

  useEffect(() => {
    let cancelled = false;
    Api.getServices()
      .then(data => {
        if (cancelled) return;
        const next = data.services || [];
        setServices(next);
        if (!filters.service && next.length) {
          setFilters(current => ({ ...current, service: next[0] }));
        }
      })
      .catch(() => {
        if (cancelled) return;
        setServices(FALLBACK_SERVICES);
        if (!filters.service) {
          setFilters(current => ({ ...current, service: FALLBACK_SERVICES[0] }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotice(null);

    Api.getProviders(filters)
      .then(data => {
        if (cancelled) return;
        setProviders(data.providers || []);
        setPagination(
          data.pagination || {
            page: 1,
            totalPages: 1,
            total: 0
          }
        );
      })
      .catch(error => {
        if (cancelled) return;
        setProviders([]);
        setPagination({ page: 1, totalPages: 1, total: 0 });
        setNotice({ tone: "danger", message: error.message });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const stats = useMemo(() => {
    if (!providers.length) {
      return {
        count: "0",
        rating: "-",
        closest: "-",
        available: "0"
      };
    }

    const avg = providers.reduce((sum, item) => sum + item.rating, 0) / providers.length;
    const closest = providers.reduce((min, item) => Math.min(min, item.distanceKm), Number.POSITIVE_INFINITY);
    const available = providers.filter(item => item.availableNow).length;

    return {
      count: String(providers.length),
      rating: `${avg.toFixed(1)} / 5`,
      closest: `${closest.toFixed(1)} km`,
      available: String(available)
    };
  }, [providers]);

  function updateFilter(key, value) {
    setFilters(current => ({
      ...current,
      [key]: value,
      page: key === "page" ? value : 1
    }));
  }

  function resetFilters() {
    setFilters({
      location: "",
      service: services[0] || FALLBACK_SERVICES[0],
      sortBy: "distance",
      availableNow: false,
      page: 1,
      limit: 8
    });
  }

  return (
    <section className="home-layout">
      <aside className="stack-column">
        <article className="panel-card">
          <div className="panel-head">
            <h2>Search Filters</h2>
            <button type="button" className="btn btn-ghost btn-small" onClick={resetFilters}>
              Reset
            </button>
          </div>

          <label className="field-label" htmlFor="locationInput">
            Location
          </label>
          <input
            id="locationInput"
            className="field-input"
            value={filters.location}
            onChange={event => updateFilter("location", event.target.value)}
            placeholder="Enter locality"
          />

          <label className="field-label" htmlFor="serviceSelect">
            Service
          </label>
          <select
            id="serviceSelect"
            className="field-input"
            value={filters.service}
            onChange={event => updateFilter("service", event.target.value)}
          >
            {(services.length ? services : FALLBACK_SERVICES).map(service => (
              <option value={service} key={service}>
                {service}
              </option>
            ))}
          </select>

          <span className="field-label">Sort By</span>
          <div className="segmented">
            {["distance", "rating", "price"].map(option => (
              <button
                type="button"
                key={option}
                className={filters.sortBy === option ? "active" : ""}
                onClick={() => updateFilter("sortBy", option)}
              >
                {option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>

          <label className="checkbox-line">
            Available now
            <input
              type="checkbox"
              checked={filters.availableNow}
              onChange={event => updateFilter("availableNow", event.target.checked)}
            />
          </label>
        </article>

        <article className="panel-card">
          <h3>Workflow</h3>
          <ul className="simple-list">
            <li>Search by service and location.</li>
            <li>Compare rating, distance, and price.</li>
            <li>Open provider details and confirm booking.</li>
            <li>Track booking lifecycle in dashboard.</li>
          </ul>
        </article>
      </aside>

      <section className="content-column">
        <Notice
          tone={notice?.tone || "info"}
          message={notice?.message}
          onDismiss={() => setNotice(null)}
        />

        <article className="hero-block">
          <div className="hero-content">
            <h1>Find Trusted Local Professionals Fast</h1>
            <p>
              Book verified providers with clear pricing, live availability, and a professional booking
              workflow.
            </p>
          </div>
          <img src="https://i.pinimg.com/736x/7e/d2/af/7ed2aff243fee7e0fd8e2221597fe455.jpg" alt="Professional worker" className="hero-image" />
        </article>

        <div className="kpi-row">
          <article className="kpi-card">
            <span>Results</span>
            <strong>{stats.count}</strong>
          </article>
          <article className="kpi-card">
            <span>Average Rating</span>
            <strong>{stats.rating}</strong>
          </article>
          <article className="kpi-card">
            <span>Closest Provider</span>
            <strong>{stats.closest}</strong>
          </article>
          <article className="kpi-card">
            <span>Available Now</span>
            <strong>{stats.available}</strong>
          </article>
        </div>

        {loading ? (
          <article className="empty-state">Loading providers...</article>
        ) : providers.length ? (
          <>
            <div className="provider-grid">
              {providers.map(provider => (
                <ProviderCard provider={provider} key={provider._id} />
              ))}
            </div>
            <div className="pagination">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={pagination.page <= 1}
                onClick={() => updateFilter("page", Math.max(1, pagination.page - 1))}
              >
                Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  updateFilter("page", Math.min(pagination.totalPages, pagination.page + 1))
                }
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <article className="empty-state">No providers matched your current filters.</article>
        )}
      </section>
    </section>
  );
}
