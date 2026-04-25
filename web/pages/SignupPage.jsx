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
      <article className="auth-card">
        <h1>Create Account</h1>
        <p>Sign up to book trusted local providers and manage your services.</p>

        <Notice
          tone={notice?.tone || "info"}
          message={notice?.message}
          onDismiss={() => setNotice(null)}
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="signupName">
            Full Name
          </label>
          <input
            id="signupName"
            className="field-input"
            value={form.name}
            onChange={event => updateField("name", event.target.value)}
          />

          <label className="field-label" htmlFor="signupEmail">
            Email
          </label>
          <input
            id="signupEmail"
            className="field-input"
            type="email"
            value={form.email}
            onChange={event => updateField("email", event.target.value)}
          />

          <label className="field-label" htmlFor="signupPhone">
            Phone
          </label>
          <input
            id="signupPhone"
            className="field-input"
            type="tel"
            value={form.phone}
            onChange={event => updateField("phone", event.target.value)}
          />

          <label className="field-label" htmlFor="signupLocation">
            Location
          </label>
          <input
            id="signupLocation"
            className="field-input"
            value={form.location}
            onChange={event => updateField("location", event.target.value)}
          />

          <label className="field-label" htmlFor="signupPassword">
            Password
          </label>
          <input
            id="signupPassword"
            className="field-input"
            type="password"
            value={form.password}
            onChange={event => updateField("password", event.target.value)}
          />

          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="muted-text">
          Already have an account?{" "}
          <Link className="inline-link" to={`/login?next=${encodeURIComponent(nextPath)}`}>
            Login
          </Link>
        </p>
      </article>
    </section>
  );
}
