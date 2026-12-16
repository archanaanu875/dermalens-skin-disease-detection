import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScanLine, ChevronRight, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';
import NearbyCareMap from '../components/NearbyCareMap';
import SpotlightCard from '../components/reactbits/SpotlightCard';

export default function DashboardPage() {
  const { user } = useAuth();
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get('/scans')
      .then(({ data }) => setRecentScans((data.scans || []).slice(0, 4)))
      .catch(() => setRecentScans([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell title="Dashboard">
      <div className="stack-lg">
        <SpotlightCard>
          <div className="row-between">
            <div className="stack-xs">
              <h1 className="t-title-1">Hello, {user?.name?.split(' ')[0] || 'there'}</h1>
              <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                Capture or upload a clear skin photo for preliminary Gemini AI review.
              </p>
            </div>
            <Link to="/scan" className="btn btn--prominent">
              <ScanLine size={18} strokeWidth={2} aria-hidden="true" />
              <span>Start Skin Scan</span>
            </Link>
          </div>
        </SpotlightCard>

        <section aria-labelledby="recent-scans-heading">
          <div className="row-between" style={{ marginBottom: '6px' }}>
            <h2 id="recent-scans-heading" className="list-section-header" style={{ margin: 0 }}>
              Recent Scans
            </h2>
            <Link to="/history" className="btn btn--plain" style={{ minHeight: '36px', fontSize: '0.875rem' }}>
              View All
            </Link>
          </div>

          {loading ? (
            <div className="card t-subhead t-secondary">Loading your recent scans…</div>
          ) : recentScans.length === 0 ? (
            <div className="card stack-sm">
              <p className="t-body" style={{ margin: 0 }}>No skin scans yet.</p>
              <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                Your uploaded photos and preliminary reports will appear here.
              </p>
              <div>
                <Link to="/scan" className="btn btn--tinted">
                  Upload First Photo
                </Link>
              </div>
            </div>
          ) : (
            <div className="list">
              {recentScans.map((scan) => (
                <Link key={scan._id} to={`/scans/${scan._id}`} className="list-row">
                  <div className="row-wrap" style={{ gap: '12px' }}>
                    <img
                      src={scan.imageUrl}
                      alt={scan.predictedDisease || 'Skin scan'}
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '10px',
                        objectFit: 'cover',
                        background: 'var(--bg-2)',
                      }}
                    />
                    <div className="stack-xs">
                      <span className="t-headline">
                        {scan.predictedDisease || 'Pending Analysis'}
                      </span>
                      <span className="t-footnote t-secondary">
                        {new Date(scan.createdAt).toLocaleDateString()}
                        {scan.confidence !== null && scan.confidence !== undefined
                          ? ` • ${scan.confidence}% confidence`
                          : ''}
                      </span>
                    </div>
                  </div>

                  <div className="row-wrap" style={{ gap: '10px' }}>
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
                    <ChevronRight size={18} style={{ color: 'var(--label-3)' }} aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {user?.location && (
          <NearbyCareMap
            location={user.location}
            doctorSpecialty="Dermatologist"
          />
        )}

        <DisclaimerBanner compact />
      </div>
    </AppShell>
  );
}
