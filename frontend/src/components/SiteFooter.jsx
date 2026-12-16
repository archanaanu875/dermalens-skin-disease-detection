import { Link } from 'react-router-dom';
import { Activity, Mail, ShieldCheck, ArrowUp } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const CURRENT_YEAR = new Date().getFullYear();

function smoothScrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function jumpToSection(e, id) {
  const el = document.getElementById(id);
  if (el) {
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function SiteFooter() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="card site-footer" aria-label="Website footer">
      <div className="footer-grid">
        {/* Brand Column */}
        <div className="stack-sm">
          <Link
            to="/"
            onClick={smoothScrollTop}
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
          <p className="t-footnote t-secondary" style={{ margin: 0, maxWidth: '280px' }}>
            AI-based preliminary dermatology triage, structured symptom insights, and location-aware
            specialist discovery for faster clinical readiness.
          </p>
          <span className="status-pill status-pill--green" style={{ alignSelf: 'flex-start' }}>
            <ShieldCheck size={13} aria-hidden="true" />
            <span>Encrypted Cloud Storage</span>
          </span>
        </div>

        {/* Platform Column */}
        <div className="stack-xs">
          <span className="footer-heading">Platform</span>
          <a href="#features" onClick={(e) => jumpToSection(e, 'features')} className="footer-link">
            Features &amp; Equipment
          </a>
          <a href="#workflow" onClick={(e) => jumpToSection(e, 'workflow')} className="footer-link">
            How It Works
          </a>
          <a href="#specialists" onClick={(e) => jumpToSection(e, 'specialists')} className="footer-link">
            Care Specialists
          </a>
          <a href="#conditions" onClick={(e) => jumpToSection(e, 'conditions')} className="footer-link">
            Conditions Library
          </a>
          <a href="#nearby-care" onClick={(e) => jumpToSection(e, 'nearby-care')} className="footer-link">
            Nearby Clinic Map
          </a>
        </div>

        {/* Account Column */}
        <div className="stack-xs">
          <span className="footer-heading">Account</span>
          <Link to={isAuthenticated ? '/scan' : '/register'} className="footer-link">
            {isAuthenticated ? 'Start Skin Scan' : 'Create Account'}
          </Link>
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="footer-link">
            {isAuthenticated ? 'Dashboard' : 'Sign In'}
          </Link>
          <Link to="/history" className="footer-link">
            Scan History
          </Link>
          <Link to="/feedback" className="footer-link">
            Feedback &amp; Reports
          </Link>
          <Link to="/forgot-password" className="footer-link">
            Reset Password
          </Link>
        </div>

        {/* Support & Safety Column */}
        <div className="stack-xs">
          <span className="footer-heading">Support &amp; Safety</span>
          <a href="mailto:archanaanu875@gmail.com" className="footer-link" style={{ gap: '6px' }}>
            <Mail size={14} aria-hidden="true" />
            <span>archanaanu875@gmail.com</span>
          </a>
          <p className="t-caption-1 t-secondary" style={{ margin: '4px 0 0', lineHeight: 1.45 }}>
            For urgent or rapidly worsening skin symptoms, seek immediate in-person medical care.
          </p>
          <div style={{ paddingTop: '6px' }}>
            <button
              type="button"
              onClick={smoothScrollTop}
              className="btn btn--tinted"
              style={{ minHeight: '38px', padding: '0 12px', fontSize: '0.8125rem' }}
            >
              <ArrowUp size={14} aria-hidden="true" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>
      </div>

      <div className="footer-bottom row-between t-caption-1 t-secondary">
        <span>© {CURRENT_YEAR} DermaLens. AI-based preliminary guidance only.</span>
        <span>Not a substitute for diagnosis or treatment by a qualified doctor.</span>
      </div>
    </footer>
  );
}
