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
      <article className="auth-card">
        <h1>Login</h1>
        <p>Access your account to confirm and track bookings.</p>

        <div className="notice notice-info">
          <span>Demo account: demo@ohoman.local / demo123</span>
        </div>

        <Notice
          tone={notice?.tone || "info"}
          message={notice?.message}
          onDismiss={() => setNotice(null)}
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="loginEmail">
            Email
          </label>
          <input
            id="loginEmail"
            className="field-input"
            type="email"
            value={form.email}
            onChange={event => updateField("email", event.target.value)}
          />

          <label className="field-label" htmlFor="loginPassword">
            Password
          </label>
          <input
            id="loginPassword"
            className="field-input"
            type="password"
            value={form.password}
            onChange={event => updateField("password", event.target.value)}
          />

          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="muted-text">
          New here?{" "}
          <Link className="inline-link" to={`/signup?next=${encodeURIComponent(nextPath)}`}>
            Create an account
          </Link>
        </p>
      </article>
    </section>
  );
}
