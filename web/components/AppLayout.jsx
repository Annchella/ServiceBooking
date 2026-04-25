import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function nextPath(pathname, search) {
  return `${pathname}${search || ""}`;
}

export default function AppLayout({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const redirectTarget = encodeURIComponent(nextPath(location.pathname, location.search));

  return (
    <div className="site-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <div className="brand-mark">OH</div>
          <div className="brand-copy">
            <strong>OhoMAN</strong>
            <span>Professional Service Booking</span>
          </div>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            Discover
          </NavLink>
          <NavLink to="/bookings">My Bookings</NavLink>
        </nav>

        <div className="account-zone">
          {isAuthenticated ? (
            <>
              <div className="account-pill">{user?.name || "User"}</div>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-secondary" to={`/login?next=${redirectTarget}`}>
                Login
              </Link>
              <Link className="btn btn-primary" to={`/signup?next=${redirectTarget}`}>
                Signup
              </Link>
            </>
          )}
        </div>
      </header>

      {children}
    </div>
  );
}
