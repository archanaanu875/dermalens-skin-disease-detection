import { ShieldAlert } from 'lucide-react';

export const DISCLAIMER_TEXT =
  'The system provides AI-based preliminary predictions and recommendations. It is not a substitute for diagnosis or treatment by a qualified doctor.';

export default function DisclaimerBanner({ compact = false }) {
  return (
    <aside
      aria-label="Medical disclaimer"
      className="card"
      style={{
        padding: compact ? '12px 16px' : '16px 20px',
        borderColor: 'var(--separator)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <ShieldAlert
          size={20}
          strokeWidth={1.75}
          aria-hidden="true"
          style={{ color: 'var(--orange)', flexShrink: 0, marginTop: '2px' }}
        />
        <div className="stack-xs">
          <span className="t-footnote" style={{ fontWeight: 600 }}>
            Preliminary Guidance Only
          </span>
          <p className="t-footnote t-secondary" style={{ margin: 0 }}>
            {DISCLAIMER_TEXT}
          </p>
        </div>
      </div>
    </aside>
  );
}
