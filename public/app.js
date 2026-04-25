const { useEffect, useMemo, useState } = React;

const API = {
  async getProviders(filters) {
    const params = new URLSearchParams({
      location: filters.location,
      service: filters.service,
      sortBy: filters.sortBy,
      availableNow: String(filters.availableNow)
    });
    const response = await fetch(`/api/providers?${params}`);
    return response.json();
  },
  async auth(path, payload) {
    const response = await fetch(`/api/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Authentication failed.");
    return data;
  },
  async createBooking(payload) {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Booking failed.");
    return data;
  },
  async getBookings(userId) {
    const response = await fetch(`/api/bookings?userId=${encodeURIComponent(userId)}`);
    return response.json();
  }
};

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("ohoman_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [filters, setFilters] = useState({
    location: "Koramangala",
    service: "Electrician",
    sortBy: "distance",
    availableNow: false
  });
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    API.getProviders(filters)
      .then(data => {
        if (ignore) return;
        setProviders(data.providers || []);
        setServices(data.services || []);
      })
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [filters]);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      return;
    }
    API.getBookings(user.id).then(data => setBookings(data.bookings || []));
  }, [user, bookingMessage]);

  const selectedServiceCopy = useMemo(() => {
    if (!filters.service) return "trusted home services near you";
    return `${filters.service.toLowerCase()} support near ${filters.location || "you"}`;
  }, [filters.service, filters.location]);

  function updateFilter(key, value) {
    setFilters(current => ({ ...current, [key]: value }));
  }

  function handleUser(nextUser) {
    setUser(nextUser);
    localStorage.setItem("ohoman_user", JSON.stringify(nextUser));
    if (nextUser.location) updateFilter("location", nextUser.location);
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("ohoman_user");
  }

  async function confirmBooking(provider) {
    if (!user) {
      setBookingMessage("Please login or create an account before confirming.");
      return;
    }

    const data = await API.createBooking({
      userId: user.id,
      providerId: provider.id,
      location: filters.location
    });
    setSelectedProvider(null);
    setBookingMessage(`Booking confirmed with ${data.booking.providerName}.`);
  }

  return (
    React.createElement("main", { className: "app-shell" },
      React.createElement(Header, { user, logout }),
      React.createElement("section", { className: "layout" },
        React.createElement("aside", null,
          React.createElement(SearchPanel, { filters, services, updateFilter }),
          React.createElement(AuthPanel, { user, onAuth: handleUser }),
          React.createElement(BookingsPanel, { bookings })
        ),
        React.createElement("section", { className: "content" },
          React.createElement("div", { className: "content-head" },
            React.createElement("div", null,
              React.createElement("h2", null, "Nearby providers"),
              React.createElement("p", null, loading ? "Checking availability..." : `${providers.length} options for ${selectedServiceCopy}`)
            ),
            bookingMessage && React.createElement("button", { className: "secondary", onClick: () => setBookingMessage("") }, bookingMessage)
          ),
          loading
            ? React.createElement("div", { className: "empty" }, "Loading providers...")
            : providers.length
              ? React.createElement("div", { className: "provider-grid" },
                  providers.map(provider => React.createElement(ProviderCard, {
                    key: provider.id,
                    provider,
                    onBook: setSelectedProvider
                  }))
                )
              : React.createElement("div", { className: "empty" }, "No providers match this search. Try a nearby locality or turn off Available Now.")
        )
      ),
      selectedProvider && React.createElement(BookingModal, {
        provider: selectedProvider,
        onClose: () => setSelectedProvider(null),
        onConfirm: confirmBooking,
        user
      })
    )
  );
}

function Header({ user, logout }) {
  return React.createElement("header", { className: "topbar" },
    React.createElement("div", { className: "brand" },
      React.createElement("div", { className: "brand-mark" }, "Oh"),
      React.createElement("div", null,
        React.createElement("h1", null, "OhoMAN"),
        React.createElement("p", null, "Find and book trusted local service providers")
      )
    ),
    React.createElement("div", { className: "user-pill" },
      React.createElement("div", null,
        React.createElement("strong", null, user ? user.name : "Guest user"),
        React.createElement("span", null, user ? user.email : "Login to confirm bookings")
      ),
      user && React.createElement("button", { className: "ghost", onClick: logout }, "Logout")
    )
  );
}

function SearchPanel({ filters, services, updateFilter }) {
  return React.createElement("section", { className: "panel" },
    React.createElement("h2", null, "Search services"),
    React.createElement("p", { className: "panel-copy" }, "Enter a locality, choose a service, and compare providers by distance or rating."),
    React.createElement("div", { className: "field" },
      React.createElement("label", { htmlFor: "location" }, "Location"),
      React.createElement("input", {
        id: "location",
        value: filters.location,
        placeholder: "Example: Koramangala",
        onChange: event => updateFilter("location", event.target.value)
      })
    ),
    React.createElement("div", { className: "field" },
      React.createElement("label", { htmlFor: "service" }, "Service"),
      React.createElement("select", {
        id: "service",
        value: filters.service,
        onChange: event => updateFilter("service", event.target.value)
      },
        services.map(service => React.createElement("option", { key: service, value: service }, service))
      )
    ),
    React.createElement("div", { className: "filter-label" }, "Sort by"),
    React.createElement("div", { className: "segmented" },
      React.createElement("button", {
        className: filters.sortBy === "distance" ? "active" : "",
        onClick: () => updateFilter("sortBy", "distance")
      }, "Distance"),
      React.createElement("button", {
        className: filters.sortBy === "rating" ? "active" : "",
        onClick: () => updateFilter("sortBy", "rating")
      }, "Rating")
    ),
    React.createElement("label", { className: "toggle-row" },
      React.createElement("span", null, "Available Now"),
      React.createElement("input", {
        type: "checkbox",
        checked: filters.availableNow,
        onChange: event => updateFilter("availableNow", event.target.checked)
      })
    )
  );
}

function AuthPanel({ user, onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "demo@ohoman.local",
    password: "demo123",
    location: "Koramangala"
  });
  const [error, setError] = useState("");

  if (user) return null;

  function setField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = mode === "login"
        ? { email: form.email, password: form.password }
        : form;
      const data = await API.auth(mode, payload);
      onAuth(data.user);
    } catch (caught) {
      setError(caught.message);
    }
  }

  return React.createElement("section", { className: "panel", style: { marginTop: 14 } },
    React.createElement("h2", null, "Account"),
    React.createElement("p", { className: "panel-copy" }, "Use the demo login or create a new customer profile."),
    React.createElement("div", { className: "auth-tabs" },
      React.createElement("button", { className: mode === "login" ? "active" : "", onClick: () => setMode("login") }, "Login"),
      React.createElement("button", { className: mode === "signup" ? "active" : "", onClick: () => setMode("signup") }, "Signup")
    ),
    React.createElement("form", { onSubmit: submit },
      mode === "signup" && React.createElement("div", { className: "field" },
        React.createElement("label", { htmlFor: "name" }, "Name"),
        React.createElement("input", { id: "name", value: form.name, onChange: event => setField("name", event.target.value) })
      ),
      React.createElement("div", { className: "field" },
        React.createElement("label", { htmlFor: "email" }, "Email"),
        React.createElement("input", { id: "email", value: form.email, onChange: event => setField("email", event.target.value) })
      ),
      React.createElement("div", { className: "field" },
        React.createElement("label", { htmlFor: "password" }, "Password"),
        React.createElement("input", { id: "password", type: "password", value: form.password, onChange: event => setField("password", event.target.value) })
      ),
      mode === "signup" && React.createElement("div", { className: "field" },
        React.createElement("label", { htmlFor: "user-location" }, "Location"),
        React.createElement("input", { id: "user-location", value: form.location, onChange: event => setField("location", event.target.value) })
      ),
      React.createElement("button", { className: "primary full", type: "submit" }, mode === "login" ? "Login" : "Create account"),
      error && React.createElement("p", { className: "error" }, error)
    )
  );
}

function ProviderCard({ provider, onBook }) {
  return React.createElement("article", { className: "provider-card" },
    React.createElement("div", { className: "provider-top" },
      React.createElement("div", null,
        React.createElement("h3", null, provider.name),
        React.createElement("span", { className: "service-tag" }, provider.service)
      ),
      React.createElement("span", { className: provider.availableNow ? "badge" : "badge off" }, provider.availableNow ? "Available" : "Later today")
    ),
    React.createElement("p", null, provider.description),
    React.createElement("div", { className: "metrics" },
      React.createElement(Metric, { label: "Rating", value: `${provider.rating} / 5` }),
      React.createElement(Metric, { label: "Distance", value: `${provider.distanceKm} km` }),
      React.createElement(Metric, { label: "ETA", value: `${provider.etaMinutes} min` })
    ),
    React.createElement("div", { className: "card-actions" },
      React.createElement("strong", null, `₹${provider.price}`),
      React.createElement("button", { className: "primary", onClick: () => onBook(provider) }, "Book Now")
    )
  );
}

function Metric({ label, value }) {
  return React.createElement("div", { className: "metric" },
    React.createElement("span", null, label),
    React.createElement("strong", null, value)
  );
}

function BookingModal({ provider, onClose, onConfirm, user }) {
  const [error, setError] = useState("");
  async function submit() {
    setError("");
    try {
      await onConfirm(provider);
    } catch (caught) {
      setError(caught.message);
    }
  }

  return React.createElement("div", { className: "modal-backdrop" },
    React.createElement("section", { className: "modal" },
      React.createElement("h2", null, provider.name),
      React.createElement("p", null, provider.description),
      React.createElement("div", { className: "metrics" },
        React.createElement(Metric, { label: "Service", value: provider.service }),
        React.createElement(Metric, { label: "Distance", value: `${provider.distanceKm} km` }),
        React.createElement(Metric, { label: "Rating", value: `${provider.rating} / 5` })
      ),
      React.createElement("div", { className: "price-line" },
        React.createElement("span", null, user ? `Booking for ${user.name}` : "Login required"),
        React.createElement("strong", null, `₹${provider.price}`)
      ),
      error && React.createElement("p", { className: "error" }, error),
      React.createElement("div", { className: "modal-actions" },
        React.createElement("button", { className: "secondary", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "primary", onClick: submit }, "Confirm Booking")
      )
    )
  );
}

function BookingsPanel({ bookings }) {
  if (!bookings.length) return null;

  return React.createElement("section", { className: "panel", style: { marginTop: 14 } },
    React.createElement("h2", null, "Recent bookings"),
    React.createElement("div", { className: "booking-list" },
      bookings.slice(0, 4).map(booking => React.createElement("div", { className: "booking-item", key: booking.id },
        React.createElement("strong", null, booking.providerName),
        React.createElement("span", null, `${booking.service} · ₹${booking.price} · ${booking.status}`)
      ))
    )
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));
