import { useEffect, useState } from 'react';
import { Star, CheckCircle2, AlertCircle } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import AppShell from '../components/AppShell';

export default function FeedbackPage() {
  const [type, setType] = useState('feedback');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchMyFeedback = () => {
    axiosClient
      .get('/feedback/my')
      .then(({ data }) => setItems(data.feedback || []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchMyFeedback();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });

    if (!message.trim()) {
      setStatus({ type: 'error', text: 'Please enter a message before sending.' });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axiosClient.post('/feedback', { type, rating, message });
      setStatus({ type: 'success', text: data.message });
      setMessage('');
      fetchMyFeedback();
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Unable to submit feedback.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Feedback">
      <div className="stack-lg" style={{ maxWidth: '640px' }}>
        <div className="stack-xs">
          <h1 className="t-title-1">Feedback & Issue Reports</h1>
          <p className="t-subhead t-secondary" style={{ margin: 0 }}>
            Share suggestions or report a bug directly to the DermaLens team.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card stack-md">
          {status.text && (
            <div
              role={status.type === 'error' ? 'alert' : 'status'}
              className={`status-pill ${status.type === 'error' ? 'status-pill--red' : 'status-pill--green'}`}
              style={{ borderRadius: '12px', padding: '10px 14px' }}
            >
              {status.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{status.text}</span>
            </div>
          )}

          <div>
            <span className="field-label">Submission Type</span>
            <div className="segmented" role="group" aria-label="Feedback type">
              {[
                { id: 'feedback', label: 'Feedback' },
                { id: 'bug', label: 'Bug Report' },
                { id: 'report', label: 'Scan Issue' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={type === opt.id}
                  onClick={() => setType(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="field-label">Rating</span>
            <div className="row-wrap" role="group" aria-label="Rating out of 5 stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  aria-pressed={rating === star}
                  onClick={() => setRating(star)}
                  className={`btn ${rating >= star ? 'btn--tinted' : 'btn--plain'}`}
                  style={{ minWidth: '44px', padding: '0 10px' }}
                >
                  <Star
                    size={18}
                    fill={rating >= star ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="fb-message" className="field-label">Details</label>
            <textarea
              id="fb-message"
              rows={4}
              required
              className="field"
              style={{ minHeight: '110px', resize: 'vertical', paddingTop: '12px' }}
              placeholder="Describe your experience or the issue you noticed…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn--prominent">
            {submitting ? 'Sending…' : 'Send Feedback'}
          </button>
        </form>

        <section aria-labelledby="past-feedback-heading">
          <h2 id="past-feedback-heading" className="list-section-header" style={{ margin: 0 }}>
            Your Previous Submissions
          </h2>
          {items.length === 0 ? (
            <div className="card t-subhead t-secondary">No submissions yet.</div>
          ) : (
            <div className="list">
              {items.map((item) => (
                <div key={item._id} className="list-row" style={{ alignItems: 'flex-start' }}>
                  <div className="stack-xs">
                    <span className="t-headline" style={{ textTransform: 'capitalize' }}>
                      {item.type} • {item.rating}/5 stars
                    </span>
                    <p className="t-subhead t-secondary" style={{ margin: 0 }}>{item.message}</p>
                    <span className="t-caption-1 t-secondary">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`status-pill ${item.status === 'closed' ? 'status-pill--green' : 'status-pill--blue'}`}>
                    {item.status === 'closed' ? 'Closed' : 'Open'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
