const TOKEN_KEY = "ohoman_token";
const USER_KEY = "ohoman_user";

function readToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function readUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (_error) {
    return null;
  }
}

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (options.auth) {
    const token = readToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }
  return payload;
}

function toQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") return;
    query.set(key, String(value));
  });
  return query.toString();
}

export const sessionStore = {
  readToken,
  readUser,
  saveSession,
  clearSession
};

export const Api = {
  signup(payload) {
    return request("/api/auth/signup", { method: "POST", body: payload });
  },
  login(payload) {
    return request("/api/auth/login", { method: "POST", body: payload });
  },
  me() {
    return request("/api/auth/me", { auth: true });
  },
  getServices() {
    return request("/api/providers/services");
  },
  getProviders(filters) {
    const query = toQuery(filters);
    return request(`/api/providers${query ? `?${query}` : ""}`);
  },
  getProvider(providerId) {
    return request(`/api/providers/${providerId}`);
  },
  createBooking(payload) {
    return request("/api/bookings", {
      method: "POST",
      body: payload,
      auth: true
    });
  },
  getBookings(filters) {
    const query = toQuery(filters);
    return request(`/api/bookings${query ? `?${query}` : ""}`, {
      auth: true
    });
  },
  updateProfile(payload) {
    return request("/api/auth/profile", {
      method: "PUT",
      body: payload,
      auth: true
    });
  }
};
