import { Link, NavLink } from "react-router-dom";

export default function Topbar({ user, isAuthenticated, logout, redirectTarget }) {
  return (
    <header className="topbar glass">
      <Link className="brand" to="/">
        <div className="brand-mark">OM</div>
        <div className="brand-copy">
          <strong>OhoMAN</strong>
          <span>Professional Service Booking</span>
        </div>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>Discover</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/help">Help</NavLink>
        <NavLink to="/bookings">My Bookings</NavLink>
        {isAuthenticated && <NavLink to="/profile">Profile</NavLink>}
      </nav>

      <div className="account-zone">
        {isAuthenticated ? (
          <>
            <Link to="/profile" className="account-pill">{user?.name || "User"}</Link>
            <button type="button" className="btn btn-secondary" onClick={logout}>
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
  );
}
