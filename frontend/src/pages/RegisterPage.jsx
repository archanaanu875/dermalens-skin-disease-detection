import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';
import PasswordField from '../components/PasswordField';
import LocationField from '../components/LocationField';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    whatsapp: '',
    email: '',
    password: '',
    location: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Create Account">
      <div className="stack-lg" style={{ maxWidth: '520px', margin: '0 auto' }}>
        <div className="stack-xs">
          <h1 className="t-title-1">Create Your Account</h1>
          <p className="t-subhead t-secondary" style={{ margin: 0 }}>
            Save your scan reports securely and access them anytime.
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
            <label htmlFor="reg-name" className="field-label">Full Name</label>
            <input
              id="reg-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              className="field"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="reg-whatsapp" className="field-label">WhatsApp Number</label>
            <input
              id="reg-whatsapp"
              name="whatsapp"
              type="tel"
              required
              autoComplete="tel"
              className="field"
              placeholder="Enter your WhatsApp number"
              value={form.whatsapp}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="field-label">Email Address</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="field"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="reg-location" className="field-label">City / Location (used for nearby clinic map)</label>
            <LocationField
              id="reg-location"
              name="location"
              placeholder="Enter your city"
              value={form.location}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="field-label">Password (minimum 6 characters)</label>
            <PasswordField
              id="reg-password"
              name="password"
              minLength={6}
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn--prominent btn--block">
            {submitting ? 'Creating Account…' : 'Create Account'}
          </button>

          <p className="t-footnote t-secondary" style={{ margin: 0, textAlign: 'center' }}>
            Already have an account?{' '}
            <Link to="/login" className="t-accent" style={{ fontWeight: 600, textDecoration: 'none' }}>
              Sign In
            </Link>
          </p>
        </form>

        <DisclaimerBanner compact />
      </div>
    </AppShell>
  );
}
