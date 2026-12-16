import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Camera,
  Sparkles,
  FileCheck2,
  ArrowRight,
  ShieldCheck,
  MapPin,
  BookOpen,
  History,
  Stethoscope,
  CheckCircle2,
  Cpu,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';
import Aurora from '../components/reactbits/Aurora';
import SplitText from '../components/reactbits/SplitText';
import ShinyText from '../components/reactbits/ShinyText';
import SpotlightCard from '../components/reactbits/SpotlightCard';

const SAMPLE_PREVIEWS = [
  {
    id: 'eczema',
    label: 'Eczema',
    condition: 'Atopic Dermatitis (Eczema)',
    confidence: 89,
    severity: 'moderate',
    tone: 'status-pill--orange',
    specialist: 'Dermatologist',
    symptoms: ['Dry scaly patches', 'Persistent itching', 'Localized redness'],
    care: 'Apply fragrance-free moisturizer within 3 minutes of bathing.',
  },
  {
    id: 'contact',
    label: 'Dermatitis',
    condition: 'Contact Dermatitis',
    confidence: 86,
    severity: 'mild',
    tone: 'status-pill--green',
    specialist: 'Allergist & Dermatologist',
    symptoms: ['Rash at contact site', 'Stinging or itching', 'Mild swelling'],
    care: 'Discontinue suspected fragrance/metal trigger and apply cool compress.',
  },
  {
    id: 'ringworm',
    label: 'Tinea',
    condition: 'Tinea Corporis (Ringworm)',
    confidence: 91,
    severity: 'mild',
    tone: 'status-pill--green',
    specialist: 'Dermatologist',
    symptoms: ['Ring-shaped raised border', 'Clearer center', 'Gradual expansion'],
    care: 'Keep skin dry and avoid sharing towels until clinically evaluated.',
  },
];

const PLATFORM_FEATURES = [
  {
    icon: Camera,
    title: 'Camera & Gallery Capture',
    description:
      'Snap a photo directly from your mobile camera or upload JPG/PNG images up to 5 MB with instant preview.',
  },
  {
    icon: Cpu,
    title: 'AI Vision + Failover Reliability',
    description:
      'Structured visual triage powered by advanced AI vision models with automatic dual-channel failover.',
  },
  {
    icon: BookOpen,
    title: 'Living Disease Knowledge Base',
    description:
      'Matches 10 seeded dermatology profiles and expands organically whenever new conditions are detected.',
  },
  {
    icon: Stethoscope,
    title: 'Actionable Care Guidance',
    description:
      'Clear precautions, gentle home care routines, next steps, and doctor-consultation alerts on every report.',
  },
  {
    icon: MapPin,
    title: 'Google Maps Clinic Finder',
    description:
      'Uses your saved city from sign-up to locate nearby dermatologists, skin clinics, and hospitals on Google Maps.',
  },
  {
    icon: History,
    title: 'Private History & Printable PDF',
    description:
      'Securely store every scan in your personal archive, reopen past assessments anytime, or print for your doctor.',
  },
];

const COVERED_CONDITIONS = [
  'Acne Vulgaris',
  'Atopic Dermatitis (Eczema)',
  'Psoriasis',
  'Tinea Corporis (Ringworm)',
  'Contact Dermatitis',
  'Rosacea',
  'Vitiligo',
  'Seborrheic Dermatitis',
  'Urticaria (Hives)',
  'Melanocytic Nevus (Mole)',
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [sampleIndex, setSampleIndex] = useState(0);
  const activeSample = SAMPLE_PREVIEWS[sampleIndex];

  const revealProps = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.4, delay, ease: [0.32, 0.72, 0, 1] },
        };

  return (
    <AppShell title="DermaLens" layout="landing">
      <div className="stack-xl">
        {/* Hero Section with subtle React Bits Aurora + Interactive Sample Preview */}
        <section
          aria-labelledby="hero-title"
          className="card"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: 'clamp(24px, 4.5vw, 48px)',
          }}
        >
          <Aurora />

          <div className="hero-grid" style={{ position: 'relative', zIndex: 1 }}>
            {/* Hero Left Copy */}
            <div className="stack-md">
              <div className="status-pill status-pill--blue" style={{ alignSelf: 'flex-start' }}>
                <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
                <ShinyText text="AI-Assisted Preliminary Skin Triage" />
              </div>

              <SplitText
                id="hero-title"
                as="h1"
                text="Understand skin concerns in seconds, before your clinic visit."
                className="t-large-title"
              />

              <p className="t-body t-secondary" style={{ margin: 0 }}>
                DermaLens combines mobile-ready photo capture, structured AI visual analysis,
                tailored care precautions, and Google Maps specialist discovery — organized in one
                calm, private clinical workspace.
              </p>

              {/* Max 2 prominent/tinted buttons per Apple buttons.md */}
              <div className="row-wrap" style={{ paddingTop: '4px' }}>
                <Link to={isAuthenticated ? '/scan' : '/register'} className="btn btn--prominent">
                  <span>Start Skin Scan</span>
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="btn btn--tinted"
                >
                  <span>Explore Features</span>
                </button>
              </div>

              <div className="row-wrap t-footnote t-secondary" style={{ paddingTop: '6px', gap: '16px' }}>
                <span className="row-wrap" style={{ gap: '6px' }}>
                  <Lock size={14} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  <span>JWT Private History</span>
                </span>
                <span className="row-wrap" style={{ gap: '6px' }}>
                  <ShieldCheck size={14} style={{ color: 'var(--green)' }} aria-hidden="true" />
                  <span>Cloudinary Secure Media</span>
                </span>
                <span className="row-wrap" style={{ gap: '6px' }}>
                  <MapPin size={14} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  <span>Local Specialist Map</span>
                </span>
              </div>
            </div>

            {/* Hero Right: Signature Interactive Sample Report Preview */}
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <SpotlightCard style={{ background: 'var(--fill-2)' }}>
                <div className="stack-md">
                  <div className="row-between">
                    <span className="t-caption-1 t-secondary" style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Interactive Report Preview
                    </span>
                    <span className={`status-pill ${activeSample.tone}`}>
                      <CheckCircle2 size={13} aria-hidden="true" />
                      <span>Severity: {activeSample.severity}</span>
                    </span>
                  </div>

                  {/* Apple Segmented Control to switch sample conditions */}
                  <div className="segmented" role="group" aria-label="Sample condition preview">
                    {SAMPLE_PREVIEWS.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={sampleIndex === idx}
                        onClick={() => setSampleIndex(idx)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <motion.div
                    key={activeSample.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                    className="card stack-sm"
                  >
                    <div className="row-between">
                      <h2 className="t-title-3">{activeSample.condition}</h2>
                      <span className="t-headline t-accent">{activeSample.confidence}%</span>
                    </div>

                    <div className="progress-track" aria-label={`Confidence ${activeSample.confidence}%`}>
                      <motion.div
                        className="progress-fill"
                        initial={shouldReduceMotion ? { width: `${activeSample.confidence}%` } : { width: 0 }}
                        animate={{ width: `${activeSample.confidence}%` }}
                        transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
                      />
                    </div>

                    <div className="stack-xs" style={{ paddingTop: '4px' }}>
                      <span className="t-caption-1 t-secondary">Detected Symptoms</span>
                      <div className="row-wrap" style={{ gap: '6px' }}>
                        {activeSample.symptoms.map((s) => (
                          <span key={s} className="status-pill status-pill--blue">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="t-footnote t-secondary" style={{ margin: 0 }}>
                      <strong>Care tip:</strong> {activeSample.care}
                    </p>

                    <div
                      className="row-between"
                      style={{
                        borderTop: '0.5px solid var(--separator)',
                        paddingTop: '10px',
                      }}
                    >
                      <span className="t-caption-1 t-secondary">
                        Maps match: <strong>{activeSample.specialist}</strong>
                      </span>
                      <Link
                        to={isAuthenticated ? '/scan' : '/register'}
                        className="t-caption-1 t-accent"
                        style={{ textDecoration: 'none', fontWeight: 600 }}
                      >
                        Try Live Scan →
                      </Link>
                    </div>
                  </motion.div>
                </div>
              </SpotlightCard>
            </motion.div>
          </div>
        </section>

        {/* Platform Features Grid */}
        <section id="features" aria-labelledby="features-heading" className="stack-md">
          <div className="stack-xs">
            <span className="t-footnote t-accent" style={{ fontWeight: 600, textTransform: 'uppercase' }}>
              Platform Capabilities
            </span>
            <h2 id="features-heading" className="t-title-1">
              Everything built for fast, structured skin triage
            </h2>
            <p className="t-body t-secondary" style={{ margin: 0, maxWidth: '680px' }}>
              Designed end-to-end from photo capture to specialist directions, keeping your images
              and scan records private to your account.
            </p>
          </div>

          <div className="grid-3">
            {PLATFORM_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div key={feat.title} {...revealProps(idx * 0.05)}>
                  <SpotlightCard style={{ height: '100%' }}>
                    <div className="stack-sm">
                      <div className="feature-icon-box">
                        <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <h3 className="t-headline">{feat.title}</h3>
                      <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                        {feat.description}
                      </p>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section id="workflow" aria-labelledby="workflow-heading" className="stack-md">
          <div className="stack-xs">
            <span className="t-footnote t-accent" style={{ fontWeight: 600, textTransform: 'uppercase' }}>
              How It Works
            </span>
            <h2 id="workflow-heading" className="t-title-1">
              From photo to actionable guidance in three steps
            </h2>
          </div>

          <div className="grid-3">
            {[
              {
                icon: Camera,
                title: 'Capture or Upload',
                text: 'Use your phone camera or select an existing JPG/PNG photo (up to 5 MB) in good natural lighting.',
              },
              {
                icon: Sparkles,
                title: 'AI Pattern Analysis',
                text: 'Images are stored securely while our backend requests structured dermatology insights from our AI engine.',
              },
              {
                icon: FileCheck2,
                title: 'Guidance & Clinic Map',
                text: 'Read symptoms, precautions, and home care, save to your history, and view nearby doctors on Google Maps.',
              },
            ].map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div key={step.title} {...revealProps(idx * 0.08)}>
                  <div className="card stack-sm" style={{ height: '100%' }}>
                    <div className="row-between">
                      <span className="status-pill status-pill--blue">Step {idx + 1}</span>
                      <Icon size={20} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                    </div>
                    <h3 className="t-headline">{step.title}</h3>
                    <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                      {step.text}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Conditions & Nearby Care Highlight */}
        <section id="conditions" aria-labelledby="conditions-heading" className="grid-2">
          <motion.div {...revealProps(0)}>
            <SpotlightCard style={{ height: '100%' }}>
              <div className="stack-md">
                <div className="stack-xs">
                  <h2 id="conditions-heading" className="t-title-2">
                    Starter Skin Knowledge Base
                  </h2>
                  <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                    Preloaded with 10 common skin conditions and expanded automatically whenever a new
                    condition is analyzed.
                  </p>
                </div>

                <div className="row-wrap" style={{ gap: '8px' }}>
                  {COVERED_CONDITIONS.map((cond) => (
                    <span key={cond} className="condition-chip">
                      {cond}
                    </span>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          <motion.div id="nearby-care" {...revealProps(0.08)}>
            <SpotlightCard style={{ height: '100%' }}>
              <div className="stack-md">
                <div className="feature-icon-box">
                  <MapPin size={22} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="stack-xs">
                  <h2 className="t-title-2">Location-Aware Doctor Recommendations</h2>
                  <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                    Your city from sign-up powers an embedded Google Maps lookup right inside every
                    report — switch between recommended specialists, skin clinics, and hospital
                    dermatology departments in one tap.
                  </p>
                </div>
                <div>
                  <Link
                    to={isAuthenticated ? '/scan' : '/register'}
                    className="btn btn--tinted"
                  >
                    <span>{isAuthenticated ? 'Run New Scan' : 'Create Free Account'}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </section>

        {/* Bottom CTA Card */}
        <motion.section aria-label="Get started" {...revealProps(0)}>
          <SpotlightCard>
            <div className="row-between">
              <div className="stack-xs" style={{ maxWidth: '580px' }}>
                <h2 className="t-title-2">Ready to check a skin concern?</h2>
                <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                  Create your free account to upload a photo, view structured insights, and track your
                  scan history safely.
                </p>
              </div>
              <div className="row-wrap">
                <Link to={isAuthenticated ? '/scan' : '/register'} className="btn btn--prominent">
                  <span>{isAuthenticated ? 'Open Scanner' : 'Create Free Account'}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </motion.section>

        <DisclaimerBanner />

        {/* Genuine Website Footer */}
        <footer
          style={{
            borderTop: '0.5px solid var(--separator)',
            paddingTop: '20px',
            paddingBottom: '8px',
          }}
          className="row-between t-footnote t-secondary"
        >
          <span>DermaLens — AI-Assisted Preliminary Skin Assessment</span>
          <div className="row-wrap" style={{ gap: '16px' }}>
            <Link to="/login" className="t-secondary" style={{ textDecoration: 'none' }}>Sign In</Link>
            <Link to="/register" className="t-secondary" style={{ textDecoration: 'none' }}>Register</Link>
            <Link to="/forgot-password" className="t-secondary" style={{ textDecoration: 'none' }}>Reset Password</Link>
          </div>
        </footer>
      </div>
    </AppShell>
  );
}
