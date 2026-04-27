import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Topbar from "./layout/Topbar";
import Footer from "./layout/Footer";

function nextPath(pathname, search) {
  return `${pathname}${search || ""}`;
}

export default function AppLayout({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1 });

    const elements = document.querySelectorAll('.reveal');
    elements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [location.pathname]);

  function handleLogout() {
    logout();
    navigate("/");
  }

  const redirectTarget = encodeURIComponent(nextPath(location.pathname, location.search));

  return (
    <div className="site-shell">
      <Topbar 
        user={user} 
        isAuthenticated={isAuthenticated} 
        logout={handleLogout} 
        redirectTarget={redirectTarget} 
      />

      <main className="animate-fade">
        {children}
      </main>

      <Footer isAuthenticated={isAuthenticated} />
    </div>
  );
}
