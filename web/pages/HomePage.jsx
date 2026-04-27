import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Api } from "../lib/api";
import Notice from "../components/Notice";
import ProviderCard from "../components/ProviderCard";
import Hero from "../components/home/Hero";
import { Features, TrustBanner } from "../components/home/HomeSections";

const FALLBACK_SERVICES = ["Electrician", "Plumber", "Cleaning", "AC Repair", "Carpenter", "Painter"];

export default function HomePage() {
  const location = useLocation();
  const queryService = new URLSearchParams(location.search).get("service");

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
    service: queryService || "",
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
      return { count: "0", rating: "-", closest: "-", available: "0" };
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
    <section className="home-container animate-fade">
      <Hero 
        filters={filters} 
        updateFilter={updateFilter} 
        services={services} 
        FALLBACK_SERVICES={FALLBACK_SERVICES} 
      />

      <div className="kpi-row">
        <article className="kpi-card glass animate-scale">
          <span>Active Pro's</span>
          <strong>240+</strong>
        </article>
        <article className="kpi-card glass animate-scale">
          <span>Success Rate</span>
          <strong>99.4%</strong>
        </article>
        <article className="kpi-card glass animate-scale">
          <span>Avg. Response</span>
          <strong>15 min</strong>
        </article>
        <article className="kpi-card glass animate-scale">
          <span>Cities</span>
          <strong>12+</strong>
        </article>
      </div>

      <section className="home-section reveal">
        <div className="section-head">
          <h2>Popular Categories</h2>
          <p>Explore our most requested professional services</p>
        </div>
        <div className="category-grid">
          {[
            { icon: "⚡", label: "Electrician" },
            { icon: "🚰", label: "Plumber" },
            { icon: "🧹", label: "Cleaning" },
            { icon: "❄️", label: "AC Repair" },
            { icon: "🔨", label: "Carpenter" },
            { icon: "🎨", label: "Painter" }
          ].map(cat => (
            <div className="category-card" key={cat.label} onClick={() => updateFilter("service", cat.label)}>
              <span className="category-icon">{cat.icon}</span>
              <span>{cat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="reveal">
        <Features />
      </div>
      <div className="reveal">
        <TrustBanner />
      </div>

      <div className="section-head reveal">
        <h2>Available Providers</h2>
        <p>Book a professional near you today</p>
      </div>

      <div className="home-layout reveal">
        <aside className="stack-column">
          <article className="panel-card glass">
            <div className="panel-head">
              <h2>Filters</h2>
              <button type="button" className="btn btn-ghost btn-small" onClick={resetFilters}>
                Reset
              </button>
            </div>

            <label className="field-label" htmlFor="locationInput">Locality</label>
            <input
              id="locationInput"
              className="field-input"
              value={filters.location}
              onChange={event => updateFilter("location", event.target.value)}
              placeholder="e.g. Downtown"
            />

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
        </aside>

        <section className="content-column">
          <Notice
            tone={notice?.tone || "info"}
            message={notice?.message}
            onDismiss={() => setNotice(null)}
          />

          {loading ? (
            <div className="provider-grid">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="provider-card skeleton" style={{ height: "280px" }}></div>
              ))}
            </div>
          ) : providers.length ? (
            <>
              <div className="provider-grid">
                {providers.map(provider => (
                  <ProviderCard provider={provider} key={provider._id} />
                ))}
              </div>
              {pagination.totalPages > 1 && (
                <div className="pagination glass">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={pagination.page <= 1}
                    onClick={() => updateFilter("page", Math.max(1, pagination.page - 1))}
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page <strong>{pagination.page}</strong> of {pagination.totalPages}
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
              )}
            </>
          ) : (
            <article className="empty-state glass">
              <p>No providers matched your current filters.</p>
              <button className="btn btn-secondary btn-small" onClick={resetFilters}>
                Clear All Filters
              </button>
            </article>
          )}
        </section>
      </div>
    </section>
  );
}
