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

export default function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const nextPath = useNextPath();

  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    email: "demo@ohoman.local",
    password: "demo123"
  });

  function updateField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.email || !form.password) {
      setNotice({ tone: "warning", message: "Email and password are required." });
      return;
    }

    setSubmitting(true);
    setNotice(null);

    try {
      const data = await Api.login({
        email: form.email.trim(),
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
        <article className="auth-card">
          <h1>Welcome Back</h1>
          <p>Login to your OhoMAN account</p>

          <Notice
            tone={notice?.tone || "info"}
            message={notice?.message}
            onDismiss={() => setNotice(null)}
          />

          <form className="auth-form" onSubmit={handleSubmit}>
            <div style={{ marginBottom: "20px" }}>
              <label className="field-label" htmlFor="loginEmail">Email Address</label>
              <input
                id="loginEmail"
                className="field-input"
                type="email"
                placeholder="demo@ohoman.local"
                value={form.email}
                onChange={event => updateField("email", event.target.value)}
              />
            </div>

            <div style={{ marginBottom: "32px" }}>
              <label className="field-label" htmlFor="loginPassword">Password</label>
              <input
                id="loginPassword"
                className="field-input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={event => updateField("password", event.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
              {submitting ? "Authenticating..." : "Sign In"}
            </button>
          </form>

          <div style={{ marginTop: "32px", textAlign: "center", borderTop: "var(--glass-border)", paddingTop: "24px" }}>
            <p className="muted-text" style={{ margin: 0 }}>
              Don't have an account?{" "}
              <Link className="inline-link" to={`/signup?next=${encodeURIComponent(nextPath)}`} style={{ color: "var(--brand)", fontWeight: 700 }}>
                Create Account
              </Link>
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
