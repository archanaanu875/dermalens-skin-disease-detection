import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  ScanLine,
  History,
  User,
  ShieldCheck,
  MessageSquare,
  LogOut,
  LogIn,
  Activity,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';

const CURRENT_YEAR = new Date().getFullYear();

function scrollToSection(e, id) {
  e.preventDefault();
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function AppShell({ title = 'DermaLens', layout = 'app', children }) {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const navItems = isAuthenticated
    ? [
        { to: '/dashboard', label: 'Home', icon: Home },
        { to: '/scan', label: 'Scan', icon: ScanLine },
        { to: '/history', label: 'History', icon: History },
        { to: '/feedback', label: 'Feedback', icon: MessageSquare },
        { to: '/profile', label: 'Profile', icon: User },
        ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
      ]
    : [
        { to: '/', label: 'Home', icon: Home },
        { to: '/login', label: 'Sign In', icon: LogIn },
        { to: '/register', label: 'Register', icon: User },
      ];

  const mobileTabItems = isAuthenticated
    ? [
        { to: '/dashboard', label: 'Home', icon: Home },
        { to: '/scan', label: 'Scan', icon: ScanLine },
        { to: '/history', label: 'History', icon: History },
        ...(isAdmin
          ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }]
          : [{ to: '/feedback', label: 'Feedback', icon: MessageSquare }]),
        { to: '/profile', label: 'Profile', icon: User },
      ]
    : navItems;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const ThemeToggle = (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle-btn"
      aria-label={isDark ? 'Switch to Day Mode' : 'Switch to Night Mode'}
      aria-pressed={isDark}
    >
      {isDark ? (
        <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{isDark ? 'Day' : 'Night'}</span>
    </button>
  );

  if (layout === 'landing') {
    return (
      <div className="app-shell">
        <header className="toolbar glass">
          <div className="landing-nav-inner">
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                color: 'var(--label)',
              }}
            >
              <Activity size={22} strokeWidth={2} style={{ color: 'var(--medical-mint)' }} aria-hidden="true" />
              <span className="t-headline">DermaLens</span>
            </Link>

            <nav className="landing-nav-links" aria-label="Page sections">
              <a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="nav-anchor">
                Features
              </a>
              <a href="#workflow" onClick={(e) => scrollToSection(e, 'workflow')} className="nav-anchor">
                How It Works
              </a>
              <a href="#specialists" onClick={(e) => scrollToSection(e, 'specialists')} className="nav-anchor">
                Specialists
              </a>
              <a href="#conditions" onClick={(e) => scrollToSection(e, 'conditions')} className="nav-anchor">
                Conditions
              </a>
              <a href="#nearby-care" onClick={(e) => scrollToSection(e, 'nearby-care')} className="nav-anchor">
                Clinic Map
              </a>
            </nav>

            <div className="row-wrap" style={{ gap: '8px' }}>
              {ThemeToggle}

              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    className="btn btn--tinted"
                    style={{ minHeight: '40px', padding: '0 14px', fontSize: '0.9375rem' }}
                  >
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/scan"
                    className="btn btn--prominent"
                    style={{ minHeight: '40px', padding: '0 14px', fontSize: '0.9375rem' }}
                  >
                    <ScanLine size={16} strokeWidth={2} aria-hidden="true" />
                    <span>Start Skin Scan</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn btn--tinted"
                    style={{ minHeight: '40px', padding: '0 14px', fontSize: '0.9375rem' }}
                  >
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn--prominent"
                    style={{ minHeight: '40px', padding: '0 14px', fontSize: '0.9375rem' }}
                  >
                    <span>Get Started</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="landing-screen">{children}</main>

        <nav className="tabbar glass" aria-label="Bottom tab navigation">
          {mobileTabItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className="tab">
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="split-layout">
        <aside className="sidebar glass" aria-label="Primary navigation">
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 12px 16px',
              textDecoration: 'none',
              color: 'var(--label)',
            }}
          >
            <Activity size={22} strokeWidth={2} style={{ color: 'var(--medical-mint)' }} aria-hidden="true" />
            <span className="t-headline">DermaLens</span>
          </Link>

          <nav className="stack-xs" style={{ flex: 1 }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className="sidebar-item"
                >
                  <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {isAuthenticated && (
            <div style={{ borderTop: '0.5px solid var(--separator)', paddingTop: '12px' }}>
              <div className="t-footnote t-secondary" style={{ padding: '0 12px 8px' }}>
                {user?.name}
              </div>
              <button type="button" onClick={handleLogout} className="sidebar-item">
                <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </aside>

        <div style={{ minWidth: 0 }}>
          <header className="toolbar glass">
            <div className="row-wrap" style={{ gap: '10px' }}>
              <Activity
                size={20}
                strokeWidth={2}
                aria-hidden="true"
                style={{ color: 'var(--medical-mint)' }}
              />
              <span className="t-headline">{title}</span>
            </div>

            <div className="row-wrap" style={{ gap: '8px' }}>
              {ThemeToggle}

              {isAuthenticated ? (
                <Link
                  to="/scan"
                  className="btn btn--prominent"
                  style={{ minHeight: '40px', padding: '0 14px', fontSize: '0.9375rem' }}
                >
                  <ScanLine size={16} strokeWidth={2} aria-hidden="true" />
                  <span>Start Skin Scan</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="btn btn--tinted"
                  style={{ minHeight: '40px', padding: '0 14px', fontSize: '0.9375rem' }}
                >
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </header>

          <main className="screen">
            {children}
            <footer
              className="row-between t-caption-1 t-secondary no-print"
              style={{
                marginTop: '36px',
                paddingTop: '16px',
                borderTop: '0.5px solid var(--separator)',
              }}
            >
              <span>© {CURRENT_YEAR} DermaLens — Preliminary AI Skin Triage</span>
              <div className="row-wrap" style={{ gap: '14px' }}>
                <Link to="/feedback" className="t-secondary" style={{ textDecoration: 'none' }}>Feedback</Link>
                <a href="mailto:archanaanu875@gmail.com" className="t-secondary" style={{ textDecoration: 'none' }}>
                  archanaanu875@gmail.com
                </a>
              </div>
            </footer>
          </main>
        </div>
      </div>

      <nav className="tabbar glass" aria-label="Bottom tab navigation">
        {mobileTabItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className="tab">
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
