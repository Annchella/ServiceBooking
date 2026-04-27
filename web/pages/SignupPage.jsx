import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Notice from "../components/Notice";
import { useAuth } from "../context/AuthContext";
import { Api } from "../lib/api";

function useNextPath() {
  const location = useLocation();
  const next = new URLSearchParams(location.search).get("next");
  return next || "/";
}

export default function SignupPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const nextPath = useNextPath();

  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "Koramangala",
    password: ""
  });

  function updateField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setNotice({ tone: "warning", message: "Name, email and password are required." });
      return;
    }
    if (form.password.length < 6) {
      setNotice({ tone: "warning", message: "Password must be at least 6 characters." });
      return;
    }

    setSubmitting(true);
    setNotice(null);

    try {
      const data = await Api.signup({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        password: form.password
      });
      setSession(data.token, data.user);
      navigate(nextPath, { replace: true });
    } catch (error) {
      setNotice({ tone: "danger", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="animate-scale">
        <article className="auth-card" style={{ maxWidth: "500px" }}>
          <h1>Join OhoMAN</h1>
          <p>Create an account to book top-rated professionals.</p>

          <Notice
            tone={notice?.tone || "info"}
            message={notice?.message}
            onDismiss={() => setNotice(null)}
          />

          <form className="auth-form" onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
              <div>
                <label className="field-label" htmlFor="signupName">Full Name</label>
                <input
                  id="signupName"
                  className="field-input"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={event => updateField("name", event.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="signupEmail">Email</label>
                <input
                  id="signupEmail"
                  className="field-input"
                  type="email"
                  placeholder="john@example.com"
                  value={form.email}
                  onChange={event => updateField("email", event.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
              <div>
                <label className="field-label" htmlFor="signupPhone">Phone</label>
                <input
                  id="signupPhone"
                  className="field-input"
                  type="tel"
                  placeholder="+1 234..."
                  value={form.phone}
                  onChange={event => updateField("phone", event.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="signupLocation">Location</label>
                <input
                  id="signupLocation"
                  className="field-input"
                  placeholder="Koramangala"
                  value={form.location}
                  onChange={event => updateField("location", event.target.value)}
                />
              </div>
            </div>

            <div style={{ marginBottom: "32px" }}>
              <label className="field-label" htmlFor="signupPassword">Create Password</label>
              <input
                id="signupPassword"
                className="field-input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={event => updateField("password", event.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={submitting}>
              {submitting ? "Creating Account..." : "Join the Community"}
            </button>
          </form>

          <div style={{ marginTop: "32px", textAlign: "center", borderTop: "var(--glass-border)", paddingTop: "24px" }}>
            <p className="muted-text" style={{ margin: 0 }}>
              Already a member?{" "}
              <Link className="inline-link" to={`/login?next=${encodeURIComponent(nextPath)}`} style={{ color: "var(--brand)", fontWeight: 700 }}>
                Log In
              </Link>
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
