import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/" className="logo">
            flateez<span className="logo-dot">.</span>
          </Link>

          <div className="nav-center">
            <Link
              to="/feed"
              className={`nav-link ${isActive('/feed') ? 'active' : ''}`}
            >
              Noticeboard
            </Link>
            <Link
              to="/properties"
              className={`nav-link ${isActive('/properties') ? 'active' : ''}`}
            >
              Flats
            </Link>
            <Link
              to="/renters"
              className={`nav-link ${isActive('/renters') ? 'active' : ''}`}
            >
              People
            </Link>
            {user && (
              <>
                <Link
                  to="/dashboard"
                  className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/messages"
                  className={`nav-link ${isActive('/messages') ? 'active' : ''}`}
                >
                  Messages
                </Link>
              </>
            )}
          </div>

          <div className="nav-right">
            {user ? (
              <div className="user-menu">
                <Link to="/profile" className="user-profile-link" title="Edit profile">
                  <div className="user-avatar">
                    {user.firstName[0]}
                    {user.lastName[0]}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{user.firstName}</span>
                    <span className="user-type">{user.userType}</span>
                  </div>
                </Link>
                <button onClick={logout} className="logout-btn" title="Logout">
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="login-btn">Log in</Link>
                <Link to="/register" className="signup-btn">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-brand">
            flateez<span className="logo-dot">.</span>
          </div>
          <p className="footer-tagline">For flats, and the people in them.</p>
          <div className="footer-links">
            <Link to="/properties">Flats</Link>
            <Link to="/renters">People</Link>
            <Link to="/register">Join</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
