import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ChevronRight, CheckCircle2, AlertTriangle, Clock, ScanLine } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function HistoryPage() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    axiosClient
      .get('/scans')
      .then(({ data }) => {
        if (active) setScans(data.scans || []);
      })
      .catch(() => {
        if (active) setError('Could not load scan history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/scans/${id}`);
      setScans((prev) => prev.filter((s) => s._id !== id));
      setConfirmDeleteId(null);
    } catch {
      setError('Failed to delete scan.');
    }
  };

  return (
    <AppShell title="Scan History">
      <div className="stack-lg">
        <div className="row-between">
          <div className="stack-xs">
            <h1 className="t-title-1">Scan History</h1>
            <p className="t-subhead t-secondary" style={{ margin: 0 }}>
              Review all of your previous preliminary skin reports.
            </p>
          </div>
          <Link to="/scan" className="btn btn--prominent">
            <ScanLine size={16} aria-hidden="true" />
            <span>Start Skin Scan</span>
          </Link>
        </div>

        {error && (
          <div role="alert" className="status-pill status-pill--red" style={{ alignSelf: 'flex-start' }}>
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="card t-subhead t-secondary">Loading scan history…</div>
        ) : scans.length === 0 ? (
          <div className="card stack-sm">
            <p className="t-body" style={{ margin: 0 }}>You have not completed any scans yet.</p>
            <div>
              <Link to="/scan" className="btn btn--tinted">Upload First Photo</Link>
            </div>
          </div>
        ) : (
          <div className="list">
            {scans.map((scan) => (
              <div key={scan._id} className="list-row" style={{ flexWrap: 'wrap' }}>
                <Link
                  to={`/scans/${scan._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    flex: 1,
                    minWidth: '220px',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <img
                    src={scan.imageUrl}
                    alt={scan.predictedDisease || 'Skin scan'}
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '12px',
                      objectFit: 'cover',
                      background: 'var(--bg-2)',
                    }}
                  />
                  <div className="stack-xs">
                    <span className="t-headline">
                      {scan.predictedDisease || 'Unfinished Scan'}
                    </span>
                    <span className="t-footnote t-secondary">
                      {new Date(scan.createdAt).toLocaleString()}
                      {scan.confidence !== null && scan.confidence !== undefined
                        ? ` • ${scan.confidence}% confidence`
                        : ''}
                    </span>
                  </div>
                </Link>

                <div className="row-wrap" style={{ gap: '8px' }}>
                  {scan.status === 'completed' ? (
                    <span className="status-pill status-pill--green">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Completed
                    </span>
                  ) : scan.status === 'failed' ? (
                    <span className="status-pill status-pill--red">
                      <AlertTriangle size={13} aria-hidden="true" />
                      Failed
                    </span>
                  ) : (
                    <span className="status-pill status-pill--orange">
                      <Clock size={13} aria-hidden="true" />
                      Pending
                    </span>
                  )}

                  {confirmDeleteId === scan._id ? (
                    <div className="row-wrap" style={{ gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleDelete(scan._id)}
                        className="btn btn--destructive"
                        style={{ minHeight: '36px', padding: '0 12px', fontSize: '0.8125rem' }}
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="btn btn--tinted"
                        style={{ minHeight: '36px', padding: '0 12px', fontSize: '0.8125rem' }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete scan ${scan.predictedDisease || scan._id}`}
                      onClick={() => setConfirmDeleteId(scan._id)}
                      className="btn btn--plain"
                      style={{ color: 'var(--red)' }}
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  )}

                  <Link
                    to={`/scans/${scan._id}`}
                    aria-label={`Open report ${scan.predictedDisease || scan._id}`}
                    style={{ color: 'var(--label-3)', display: 'inline-flex', padding: '8px' }}
                  >
                    <ChevronRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <DisclaimerBanner compact />
      </div>
    </AppShell>
  );
}
