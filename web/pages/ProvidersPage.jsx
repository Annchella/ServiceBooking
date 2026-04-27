import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { Api } from "../lib/api";
import Notice from "../components/Notice";
import ProviderCard from "../components/ProviderCard";

export default function ProvidersPage() {
  const location = useLocation();
  const queryService = new URLSearchParams(location.search).get("service");

  const [notice, setNotice] = useState(null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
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
    limit: 12
  });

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
      service: queryService || "",
      sortBy: "distance",
      availableNow: false,
      page: 1,
      limit: 12
    });
  }

  return (
    <section className="providers-page animate-fade" style={{ padding: "40px 0" }}>
      <div className="section-head" style={{ marginBottom: "40px" }}>
        <h1 style={{ fontSize: "3rem" }}>{filters.service ? `${filters.service}s` : "All Professionals"}</h1>
        <p>Expert professionals ready to help with your home needs</p>
      </div>

      <div className="home-layout">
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
            
            <div style={{ marginTop: '24px' }}>
                <Link to="/services" className="btn btn-ghost btn-block btn-small">
                    ← Back to Services
                </Link>
            </div>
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
              {[1, 2, 3, 4, 5, 6].map(i => (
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
              <p>No {filters.service.toLowerCase()}s matched your filters.</p>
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
