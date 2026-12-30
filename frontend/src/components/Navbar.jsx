import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Compass, Menu, X } from 'lucide-react';

export function Navbar({ user, onSignOut }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef(null);
  const navWrapRef = useRef(null);

  const isAdmin = user?.role === 'admin';
  const homePath = user ? (isAdmin ? '/admin' : '/home') : '/';

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    }
    function onClickOutside(e) {
      if (navWrapRef.current && !navWrapRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [menuOpen]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="app-header no-print" ref={navWrapRef}>
        <div className="header-inner">
          <Link to={homePath} className="brand-group" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark" aria-hidden="true">
              <Compass size={16} strokeWidth={2} />
            </span>
            <span className="brand-name">CareerCompass</span>
          </Link>

          <button
            ref={toggleBtnRef}
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
          </button>

          <nav
            id="main-navigation"
            className={`header-nav ${menuOpen ? 'is-open' : ''}`}
            aria-label="Main navigation"
          >
            <NavLink
              to={homePath}
              end
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              Home
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              About Us
            </NavLink>

            {user && !isAdmin && (
              <>
                <NavLink
                  to="/evaluate"
                  className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Evaluation
                </NavLink>
                <NavLink
                  to="/reports"
                  className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Reports
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Profile
                </NavLink>
              </>
            )}

            {user ? (
              <button
                type="button"
                className="header-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
              >
                Sign Out
              </button>
            ) : (
              <NavLink
                to="/auth"
                className={({ isActive }) => `header-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Sign In
              </NavLink>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
