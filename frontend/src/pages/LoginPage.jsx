import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import PasswordField from '../components/PasswordField';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await login({ email, password });
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Sign In">
      <div className="stack-lg" style={{ maxWidth: '460px', margin: '0 auto' }}>
        <div className="stack-xs">
          <h1 className="t-title-1">Sign In</h1>
          <p className="t-subhead t-secondary" style={{ margin: 0 }}>
            Access your skin scan dashboard and past reports.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card stack-md" noValidate>
          {error && (
            <div role="alert" className="status-pill status-pill--red" style={{ borderRadius: '12px', padding: '10px 14px' }}>
              <AlertCircle size={16} strokeWidth={2} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="field-label">Email Address</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              className="field"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <div className="row-between" style={{ marginBottom: '6px' }}>
              <label htmlFor="login-password" className="field-label" style={{ margin: 0 }}>
                Password
              </label>
              <Link to="/forgot-password" className="t-footnote t-accent" style={{ textDecoration: 'none', fontWeight: 500 }}>
                Forgot Password?
              </Link>
            </div>
            <PasswordField
              id="login-password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn--prominent btn--block">
            {submitting ? 'Signing In…' : 'Sign In'}
          </button>

          <p className="t-footnote t-secondary" style={{ margin: 0, textAlign: 'center' }}>
            New to DermaLens?{' '}
            <Link to="/register" className="t-accent" style={{ fontWeight: 600, textDecoration: 'none' }}>
              Create Account
            </Link>
          </p>
        </form>
      </div>
    </AppShell>
  );
}
