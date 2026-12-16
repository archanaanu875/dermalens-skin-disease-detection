import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import AppShell from '../components/AppShell';

export default function ForgotPasswordPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const { data } = await axiosClient.post('/auth/forgot-password', { name, email });
      setSuccessMsg(data.message);
      setName('');
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Forgot Password">
      <div className="stack-lg" style={{ maxWidth: '460px', margin: '0 auto' }}>
        <div className="stack-xs">
          <h1 className="t-title-1">Reset Password Request</h1>
          <p className="t-subhead t-secondary" style={{ margin: 0 }}>
            Submit your name and email. Our admin team at archanaanu875@gmail.com will review and assist you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card stack-md" noValidate>
          {error && (
            <div role="alert" className="status-pill status-pill--red" style={{ borderRadius: '12px', padding: '10px 14px' }}>
              <AlertCircle size={16} strokeWidth={2} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div role="status" className="status-pill status-pill--green" style={{ borderRadius: '12px', padding: '12px 14px' }}>
              <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <div>
            <label htmlFor="fp-name" className="field-label">Full Name</label>
            <input
              id="fp-name"
              type="text"
              required
              className="field"
              placeholder="Enter your registered name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="fp-email" className="field-label">Email Address</label>
            <input
              id="fp-email"
              type="email"
              required
              className="field"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn--prominent btn--block">
            {submitting ? 'Sending Request…' : 'Send Reset Request'}
          </button>

          <Link to="/login" className="btn btn--plain" style={{ alignSelf: 'center' }}>
            Back to Sign In
          </Link>
        </form>
      </div>
    </AppShell>
  );
}
