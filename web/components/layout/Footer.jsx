import { Link } from "react-router-dom";

export default function Footer({ isAuthenticated }) {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="brand-mark">OM</div>
          <strong>OhoMAN</strong>
          <p>Your trusted partner for professional home services. We bring quality and reliability to your doorstep.</p>
          
          <div className="footer-newsletter">
            <h4>Subscribe to our Newsletter</h4>
            <div className="newsletter-form">
              <input type="email" placeholder="your@email.com" />
              <button className="btn btn-primary btn-small">Join</button>
            </div>
          </div>

          <div className="footer-socials">
            <a href="#" className="social-icon">𝕏</a>
            <a href="#" className="social-icon">📸</a>
            <a href="#" className="social-icon">💼</a>
            <a href="#" className="social-icon">📺</a>
          </div>
        </div>
        <div className="footer-links">
          <div className="footer-group">
            <h4>Platform</h4>
            <Link to="/">Discover</Link>
            <Link to="/services">All Services</Link>
            <Link to="/help">Help Center</Link>
            <Link to="/bookings">Track Booking</Link>
          </div>
          <div className="footer-group">
            <h4>Account</h4>
            <Link to="/bookings">My Bookings</Link>
            <Link to="/profile">Profile Settings</Link>
            {!isAuthenticated && <Link to="/login">Login</Link>}
            {!isAuthenticated && <Link to="/signup">Create Account</Link>}
          </div>
          <div className="footer-group">
            <h4>Legal</h4>
            <a href="#">About Us</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2026 OhoMAN Services. All rights reserved.</p>
        <div style={{ display: "flex", gap: "20px" }}>
          <span>Privacy</span>
          <span>Terms</span>
          <span>Support</span>
        </div>
      </div>
    </footer>
  );
}
