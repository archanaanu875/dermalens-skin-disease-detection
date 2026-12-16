import { Link } from 'react-router-dom';
import { Camera, Sparkles, FileCheck2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';
import SplitText from '../components/reactbits/SplitText';
import ShinyText from '../components/reactbits/ShinyText';
import SpotlightCard from '../components/reactbits/SpotlightCard';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <AppShell title="DermaLens">
      <div className="stack-lg">
        {/* Hero Card (Opaque content layer with subtle Apple radial sheen) */}
        <section
          aria-labelledby="hero-title"
          className="card"
          style={{ padding: 'clamp(24px, 4vw, 40px)' }}
        >
          <div className="stack-md" style={{ maxWidth: '640px' }}>
            <div className="status-pill status-pill--blue" style={{ alignSelf: 'flex-start' }}>
              <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
              <ShinyText text="Gemini Multimodal Preliminary Skin Triage" />
            </div>

            <SplitText
              id="hero-title"
              as="h1"
              text="Clear preliminary insights for skin concerns."
              className="t-large-title"
            />

            <p className="t-body t-secondary" style={{ margin: 0 }}>
              Capture a clear photo or upload from your gallery. DermaLens reviews visual patterns,
              highlights possible conditions, and shares gentle next-step care guidance.
            </p>

            {/* At most 2 prominent/tinted actions per Apple buttons.md */}
            <div className="row-wrap" style={{ paddingTop: '6px' }}>
              <Link to={isAuthenticated ? '/scan' : '/register'} className="btn btn--prominent">
                <span>Start Skin Scan</span>
                <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </Link>

              <Link to={isAuthenticated ? '/history' : '/login'} className="btn btn--tinted">
                <span>{isAuthenticated ? 'View Scan History' : 'Sign In'}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 3-Step Clinical Workflow */}
        <section aria-labelledby="how-it-works-heading" className="stack-sm">
          <h2 id="how-it-works-heading" className="list-section-header" style={{ margin: 0 }}>
            How DermaLens Works
          </h2>

          <div className="grid-3">
            <SpotlightCard>
              <div className="stack-sm">
                <Camera size={22} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                <h3 className="t-headline">Capture or Upload</h3>
                <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                  Take a well-lit photo with your camera or pick a JPG/PNG file up to 5 MB.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard>
              <div className="stack-sm">
                <Sparkles size={22} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                <h3 className="t-headline">Structured AI Review</h3>
                <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                  Your image is stored securely and evaluated with automatic primary-to-backup Gemini routing.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard>
              <div className="stack-sm">
                <FileCheck2 size={22} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                <h3 className="t-headline">Actionable Guidance</h3>
                <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                  Review symptoms, precautions, home care tips, and save every report in your private history.
                </p>
              </div>
            </SpotlightCard>
          </div>
        </section>

        <DisclaimerBanner />
      </div>
    </AppShell>
  );
}
