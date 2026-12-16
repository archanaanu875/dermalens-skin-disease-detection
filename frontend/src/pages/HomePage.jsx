import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Camera,
  Sparkles,
  ArrowRight,
  MapPin,
  BookOpen,
  Stethoscope,
  CheckCircle2,
  Cpu,
  Lock,
  ScanLine,
  Microscope,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';
import SiteFooter from '../components/SiteFooter';
import Aurora from '../components/reactbits/Aurora';
import SplitText from '../components/reactbits/SplitText';
import ShinyText from '../components/reactbits/ShinyText';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import TiltedCard from '../components/reactbits/TiltedCard';
import heroDermatologistImg from '../assets/hero-dermatologist.jpg';
import medicalEquipmentImg from '../assets/medical-equipment.jpg';
import doctorConsultationImg from '../assets/doctor-consultation.jpg';
import skinScanPreviewImg from '../assets/skin-scan-preview.jpg';

const SAMPLE_PREVIEWS = [
  {
    id: 'eczema',
    label: 'Eczema',
    condition: 'Atopic Dermatitis (Eczema)',
    confidence: 89,
    severity: 'moderate',
    tone: 'status-pill--orange',
    specialist: 'Dermatologist',
    symptoms: ['Dry scaly patches', 'Persistent itching', 'Redness'],
    care: 'Apply thick fragrance-free moisturizer within 3 minutes after bathing.',
  },
  {
    id: 'contact',
    label: 'Dermatitis',
    condition: 'Contact Dermatitis',
    confidence: 86,
    severity: 'mild',
    tone: 'status-pill--green',
    specialist: 'Allergist & Dermatologist',
    symptoms: ['Localized rash', 'Stinging / itching', 'Mild swelling'],
    care: 'Stop contact with suspected fragrance/metal trigger and apply cool compress.',
  },
  {
    id: 'ringworm',
    label: 'Tinea',
    condition: 'Tinea Corporis (Ringworm)',
    confidence: 91,
    severity: 'mild',
    tone: 'status-pill--green',
    specialist: 'Dermatologist',
    symptoms: ['Ring-shaped border', 'Clearer center', 'Gradual spread'],
    care: 'Keep affected area clean and dry; avoid sharing towels or bedding.',
  },
];

const SHOWCASE_FEATURES = [
  {
    id: 'capture',
    label: 'Smart Capture',
    icon: Camera,
    headline: 'Mobile-first camera & symptom intake',
    description:
      'Snap directly with your phone camera or drag-and-drop JPG/PNG images up to 5 MB. Tag optional itch, pain, or duration notes so AI triage matches your full context.',
    bullets: ['Instant mobile camera launch', '5 MB validated JPG/PNG upload', 'Optional symptom & duration tags'],
  },
  {
    id: 'triage',
    label: 'AI Triage',
    icon: Cpu,
    headline: 'Structured AI vision with dual-channel reliability',
    description:
      'Every scan runs through multimodal visual analysis with automatic backup failover, returning structured severity levels, probable condition names, and confidence metrics.',
    bullets: ['Structured dermatology insights', 'Automatic primary-to-backup failover', 'Non-skin & blurry image guardrails'],
  },
  {
    id: 'knowledge',
    label: 'Knowledge DB',
    icon: BookOpen,
    headline: 'Living disease & care encyclopedia',
    description:
      'Matches 10 clinically curated skin profiles immediately and grows organically as new conditions are evaluated, providing clear home care and safety precautions.',
    bullets: ['Symptoms, causes & affected areas', 'Actionable home-care steps', 'Clear doctor-consultation flags'],
  },
  {
    id: 'maps',
    label: 'Clinic Map',
    icon: MapPin,
    headline: 'Google Maps specialist discovery from your city',
    description:
      'Uses the location stored in your profile at sign-up to display nearby dermatologists, skin clinics, and hospital departments with one-tap Google Maps directions.',
    bullets: ['Powered by your saved account city', 'Filter specialists, clinics & hospitals', 'Printable report for your visit'],
  },
];

const SPECIALIST_CARDS = [
  {
    image: heroDermatologistImg,
    alt: 'Dermatologist holding digital dermatoscope and tablet in clinic',
    tag: 'General Dermatology',
    title: 'Inflammatory & Chronic Skin Care',
    subtitle: 'Illustrative clinical focus: Eczema, Psoriasis, Acne & Rosacea evaluations',
    note: 'Pair visual screening reports with dermatologist skin-barrier therapy.',
  },
  {
    image: medicalEquipmentImg,
    alt: 'Digital dermatoscope and clinical examination light on glass clinic table',
    tag: 'Optical Dermoscopy',
    title: 'Precision Surface & Pigment Review',
    subtitle: 'Illustrative diagnostic equipment: Polarized LED dermoscopy lens',
    note: 'AI pattern screening complements close-up clinical dermoscopy exams.',
  },
  {
    image: doctorConsultationImg,
    alt: 'Doctor reviewing digital skin diagram on tablet with patient',
    tag: 'Guided Consultation',
    title: 'Patient-Ready Visit Summaries',
    subtitle: 'Illustrative consultation flow: Printable symptom & timeline reports',
    note: 'Bring your saved report and photos directly to your local appointment.',
  },
];

const CONDITION_ENCYCLOPEDIA = [
  {
    name: 'Acne Vulgaris',
    severity: 'mild',
    tone: 'status-pill--green',
    summary: 'Inflammatory hair-follicle condition caused by clogged pores and excess sebum.',
    symptoms: ['Blackheads & whiteheads', 'Red papules', 'Oily skin texture'],
    care: 'Use a gentle non-comedogenic cleanser and avoid squeezing lesions.',
  },
  {
    name: 'Atopic Dermatitis (Eczema)',
    severity: 'moderate',
    tone: 'status-pill--orange',
    summary: 'Chronic skin-barrier sensitivity leading to dry, itchy, inflamed patches.',
    symptoms: ['Dry scaly skin', 'Persistent itch', 'Inner elbow/knee flares'],
    care: 'Lock in moisture with fragrance-free cream right after lukewarm showers.',
  },
  {
    name: 'Psoriasis',
    severity: 'moderate',
    tone: 'status-pill--orange',
    summary: 'Immune-mediated rapid skin turnover creating well-defined silvery scaly plaques.',
    symptoms: ['Raised scaly plaques', 'Silvery scales', 'Scalp/elbow patches'],
    care: 'Soften scales with gentle emollients and consult a dermatologist for topicals.',
  },
  {
    name: 'Tinea Corporis (Ringworm)',
    severity: 'mild',
    tone: 'status-pill--green',
    summary: 'Superficial fungal rash forming expanding circular patches with raised borders.',
    symptoms: ['Ring-shaped border', 'Itching', 'Clearer center zone'],
    care: 'Keep area clean and dry; avoid sharing towels until properly treated.',
  },
  {
    name: 'Contact Dermatitis',
    severity: 'mild',
    tone: 'status-pill--green',
    summary: 'Localized allergic or irritant reaction following direct skin contact.',
    symptoms: ['Localized redness', 'Burning or stinging', 'Dryness/blisters'],
    care: 'Rinse gently with cool water and stop exposure to suspected irritants.',
  },
  {
    name: 'Rosacea',
    severity: 'mild',
    tone: 'status-pill--green',
    summary: 'Chronic facial redness, flushing, and sensitivity across cheeks and nose.',
    symptoms: ['Central facial flushing', 'Visible small vessels', 'Warm stinging'],
    care: 'Wear daily SPF 30+ mineral sunscreen and minimize heat/spicy triggers.',
  },
  {
    name: 'Vitiligo',
    severity: 'moderate',
    tone: 'status-pill--orange',
    summary: 'Autoimmune pigment loss causing smooth, well-defined white skin patches.',
    symptoms: ['Depigmented patches', 'Symmetrical spots', 'Sun sensitivity'],
    care: 'Protect depigmented skin strictly with broad-spectrum SPF 50+ sunscreen.',
  },
  {
    name: 'Seborrheic Dermatitis',
    severity: 'mild',
    tone: 'status-pill--green',
    summary: 'Relapsing flaking and mild redness on oil-rich scalp and facial fold areas.',
    symptoms: ['Yellowish/white flakes', 'Mild scalp itch', 'Nose-fold redness'],
    care: 'Cleanse gently and consult a clinician for targeted anti-flaking washes.',
  },
  {
    name: 'Urticaria (Hives)',
    severity: 'moderate',
    tone: 'status-pill--orange',
    summary: 'Sudden raised itchy welts triggered by histamine release or allergens.',
    symptoms: ['Raised pink wheals', 'Intense itching', 'Shifting welts'],
    care: 'Apply cool compresses; seek urgent care immediately if breathing swells.',
  },
  {
    name: 'Melanocytic Nevus (Mole)',
    severity: 'varies',
    tone: 'status-pill--blue',
    summary: 'Pigmented melanocyte cluster; changing moles need prompt dermoscopy review.',
    symptoms: ['Uniform tan/brown spot', 'Round border', 'Flat or raised'],
    care: 'Track ABCDE changes and schedule dermoscopy for any evolving spot.',
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [sampleIndex, setSampleIndex] = useState(0);
  const [featureIndex, setFeatureIndex] = useState(0);
  const [conditionIndex, setConditionIndex] = useState(1);

  const activeSample = SAMPLE_PREVIEWS[sampleIndex];
  const activeFeature = SHOWCASE_FEATURES[featureIndex];
  const activeCondition = CONDITION_ENCYCLOPEDIA[conditionIndex];
  const ActiveFeatureIcon = activeFeature.icon;

  const revealProps = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.42, delay, ease: [0.32, 0.72, 0, 1] },
        };

  return (
    <AppShell title="DermaLens" layout="landing">
      <div className="stack-xl">
        {/* 1. HERO VISUAL STAGE */}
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
            {/* Hero Left Copy + Metrics */}
            <div className="stack-md">
              <div className="status-pill status-pill--blue" style={{ alignSelf: 'flex-start' }}>
                <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
                <ShinyText text="AI-Powered Preliminary Dermatology Triage" />
              </div>

              <SplitText
                id="hero-title"
                as="h1"
                text="Clinical clarity for every skin concern."
                className="t-large-title"
              />

              <p className="t-body t-secondary" style={{ margin: 0 }}>
                Snap or upload a photo, add optional symptom notes, receive structured AI triage
                guidance in seconds, and find nearby dermatologists on Google Maps.
              </p>

              <div className="row-wrap" style={{ paddingTop: '4px' }}>
                <Link to={isAuthenticated ? '/scan' : '/register'} className="btn btn--prominent">
                  <ScanLine size={18} strokeWidth={2} aria-hidden="true" />
                  <span>Start Skin Scan</span>
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="btn btn--tinted"
                >
                  <span>Explore Features</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>

              {/* Visual Clinical Trust Metrics */}
              <div className="metric-grid" style={{ paddingTop: '6px' }}>
                <div className="metric-tile">
                  <div className="t-title-3 t-accent">10+</div>
                  <div className="t-caption-1 t-secondary">Seeded Profiles</div>
                </div>
                <div className="metric-tile">
                  <div className="t-title-3 t-accent">Dual-AI</div>
                  <div className="t-caption-1 t-secondary">Failover Engine</div>
                </div>
                <div className="metric-tile">
                  <div className="t-title-3 t-accent">Maps</div>
                  <div className="t-caption-1 t-secondary">Local Clinic Sync</div>
                </div>
              </div>
            </div>

            {/* Hero Right: Realistic Dermatologist Visual + Live Animated Scanner HUD */}
            <div>
              <div className="hero-visual-stage">
                <span className="scan-overlay-badge">
                  <span className="scan-pulse-dot" />
                  <span>Live AI Triage Preview</span>
                </span>

                {!shouldReduceMotion && (
                  <motion.div
                    className="scan-beam"
                    animate={{ top: ['44%', '82%', '44%'] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}

                <img
                  src={skinScanPreviewImg}
                  alt="Clinician scanning a mild dry redness patch on a forearm using a smartphone dermatoscope"
                  className="hero-visual-photo"
                  style={{ objectPosition: 'center center' }}
                />
              </div>

              {/* Interactive Sample HUD Card overlapping bottom cleanly */}
              <div className="hero-floating-hud">
                <SpotlightCard>
                  <div className="stack-sm">
                    <div className="row-between">
                      <div className="segmented" role="group" aria-label="Interactive sample condition">
                        {SAMPLE_PREVIEWS.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={sampleIndex === idx}
                            onClick={() => setSampleIndex(idx)}
                            style={{ minHeight: '34px', padding: '0 12px', fontSize: '0.8125rem' }}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>

                      <span className={`status-pill ${activeSample.tone}`}>
                        <CheckCircle2 size={13} aria-hidden="true" />
                        <span>{activeSample.severity}</span>
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeSample.id}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                        className="stack-xs"
                      >
                        <div className="row-between">
                          <span className="t-headline">{activeSample.condition}</span>
                          <span className="t-headline t-accent">{activeSample.confidence}%</span>
                        </div>

                        <div className="progress-track">
                          <motion.div
                            className="progress-fill"
                            initial={shouldReduceMotion ? { width: `${activeSample.confidence}%` } : { width: 0 }}
                            animate={{ width: `${activeSample.confidence}%` }}
                            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
                          />
                        </div>

                        <div className="row-between" style={{ paddingTop: '4px' }}>
                          <span className="t-caption-1 t-secondary">
                            Specialist: <strong>{activeSample.specialist}</strong>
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
                    </AnimatePresence>
                  </div>
                </SpotlightCard>
              </div>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE EQUIPMENT & FEATURE SHOWCASE */}
        <section id="features" aria-labelledby="features-heading" className="stack-md">
          <div className="stack-xs">
            <span className="t-footnote t-accent" style={{ fontWeight: 600, textTransform: 'uppercase' }}>
              Platform Features &amp; Diagnostics
            </span>
            <h2 id="features-heading" className="t-title-1">
              Designed like a modern dermatology triage desk
            </h2>
          </div>

          <div className="grid-2" style={{ alignItems: 'center' }}>
            <motion.div {...revealProps(0)}>
              <TiltedCard
                imageSrc={medicalEquipmentImg}
                altText="Precision digital dermatoscope and clinical examination penlight"
                captionText="Clinical dermoscopy inspiration paired with instant smartphone AI screening"
                maxHeight={380}
              />
            </motion.div>

            <motion.div {...revealProps(0.08)}>
              <SpotlightCard>
                <div className="stack-md">
                  <div className="segmented" role="group" aria-label="Platform feature tabs">
                    {SHOWCASE_FEATURES.map((feat, idx) => (
                      <button
                        key={feat.id}
                        type="button"
                        aria-pressed={featureIndex === idx}
                        onClick={() => setFeatureIndex(idx)}
                      >
                        {feat.label}
                      </button>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFeature.id}
                      initial={shouldReduceMotion ? false : { opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, x: -8 }}
                      transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
                      className="stack-md"
                    >
                      <div className="row-wrap">
                        <div className="feature-icon-box">
                          <ActiveFeatureIcon size={22} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <h3 className="t-title-3" style={{ flex: 1 }}>
                          {activeFeature.headline}
                        </h3>
                      </div>

                      <p className="t-body t-secondary" style={{ margin: 0 }}>
                        {activeFeature.description}
                      </p>

                      <ul style={{ margin: 0, paddingLeft: '20px' }} className="stack-xs t-subhead">
                        {activeFeature.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>

                      <div>
                        <Link to={isAuthenticated ? '/scan' : '/register'} className="btn btn--prominent">
                          <span>{isAuthenticated ? 'Open Scanner' : 'Try It Free'}</span>
                          <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </SpotlightCard>
            </motion.div>
          </div>
        </section>

        {/* 3. ANIMATED 3-STEP VISUAL FLOW */}
        <section id="workflow" aria-labelledby="workflow-heading" className="stack-md">
          <div className="stack-xs">
            <span className="t-footnote t-accent" style={{ fontWeight: 600, textTransform: 'uppercase' }}>
              End-to-End Flow
            </span>
            <h2 id="workflow-heading" className="t-title-1">
              From photo capture to nearby clinic care
            </h2>
          </div>

          <div className="grid-3">
            {/* Step 1 */}
            <motion.div {...revealProps(0)}>
              <SpotlightCard style={{ height: '100%' }}>
                <div className="stack-md">
                  <div className="row-between">
                    <span className="status-pill status-pill--blue">01 Capture</span>
                    <Camera size={20} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  </div>
                  <div
                    className="metric-tile row-between"
                    style={{ borderStyle: 'dashed' }}
                  >
                    <span className="t-footnote t-secondary">JPG / PNG • Max 5 MB</span>
                    <span className="status-pill status-pill--green">Ready</span>
                  </div>
                  <h3 className="t-headline">Take Photo + Symptom Tags</h3>
                  <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                    Capture directly with your phone camera and tag itch, pain, or duration before upload.
                  </p>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Step 2 */}
            <motion.div {...revealProps(0.08)}>
              <SpotlightCard style={{ height: '100%' }}>
                <div className="stack-md">
                  <div className="row-between">
                    <span className="status-pill status-pill--blue">02 AI Review</span>
                    <Microscope size={20} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  </div>
                  <div className="metric-tile row-between">
                    <span className="t-footnote t-secondary">Pattern Screening</span>
                    <div className="wave-bars" aria-hidden="true">
                      {[14, 24, 18, 28, 16].map((h, i) => (
                        <motion.span
                          key={i}
                          className="wave-bar"
                          animate={shouldReduceMotion ? { height: h } : { height: [h * 0.5, h, h * 0.6] }}
                          transition={{ duration: 1.2, delay: i * 0.14, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      ))}
                    </div>
                  </div>
                  <h3 className="t-headline">Structured Clinical Output</h3>
                  <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                    Secure cloud image storage + structured AI prediction with automatic backup channel failover.
                  </p>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Step 3 */}
            <motion.div {...revealProps(0.16)}>
              <SpotlightCard style={{ height: '100%' }}>
                <div className="stack-md">
                  <div className="row-between">
                    <span className="status-pill status-pill--blue">03 Care &amp; Map</span>
                    <MapPin size={20} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  </div>
                  <div className="metric-tile row-between">
                    <span className="t-footnote t-secondary">Profile City Sync</span>
                    <span className="status-pill status-pill--green">Google Maps</span>
                  </div>
                  <h3 className="t-headline">Care Advice &amp; Local Doctors</h3>
                  <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                    View home care, save printable reports in History, and locate dermatologists near your city.
                  </p>
                </div>
              </SpotlightCard>
            </motion.div>
          </div>
        </section>

        {/* 4. REALISTIC SPECIALISTS & CLINICAL EQUIPMENT SHOWCASE */}
        <section id="specialists" aria-labelledby="specialists-heading" className="stack-md">
          <div className="row-between">
            <div className="stack-xs">
              <span className="t-footnote t-accent" style={{ fontWeight: 600, textTransform: 'uppercase' }}>
                Clinical Care Alignment
              </span>
              <h2 id="specialists-heading" className="t-title-1">
                Built to bridge home screening with specialist care
              </h2>
            </div>
            <span className="t-caption-1 t-secondary">
              Illustrative care specialties &amp; diagnostic imagery
            </span>
          </div>

          <div className="grid-3">
            {SPECIALIST_CARDS.map((card, idx) => (
              <motion.article
                key={card.title}
                {...revealProps(idx * 0.08)}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                className="card specialist-card stack-md"
              >
                <div className="photo-frame">
                  <img src={card.image} alt={card.alt} loading="lazy" />
                </div>
                <div className="stack-xs">
                  <span className="status-pill status-pill--blue" style={{ alignSelf: 'flex-start' }}>
                    <Stethoscope size={13} aria-hidden="true" />
                    <span>{card.tag}</span>
                  </span>
                  <h3 className="t-headline">{card.title}</h3>
                  <p className="t-caption-1 t-secondary" style={{ margin: 0 }}>
                    {card.subtitle}
                  </p>
                  <p className="t-subhead t-secondary" style={{ margin: '4px 0 0' }}>
                    {card.note}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* 5. INTERACTIVE CONDITION ENCYCLOPEDIA */}
        <section id="conditions" aria-labelledby="conditions-heading" className="stack-md">
          <div className="stack-xs">
            <span className="t-footnote t-accent" style={{ fontWeight: 600, textTransform: 'uppercase' }}>
              Interactive Condition Library
            </span>
            <h2 id="conditions-heading" className="t-title-1">
              Tap any condition to preview guidance
            </h2>
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            <SpotlightCard>
              <div className="stack-md">
                <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                  Preloaded with 10 common dermatology conditions and expanded automatically as new
                  cases are analyzed:
                </p>
                <div className="row-wrap" style={{ gap: '8px' }}>
                  {CONDITION_ENCYCLOPEDIA.map((cond, idx) => (
                    <button
                      key={cond.name}
                      type="button"
                      aria-pressed={conditionIndex === idx}
                      onClick={() => setConditionIndex(idx)}
                      className="condition-chip"
                    >
                      {cond.name}
                    </button>
                  ))}
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCondition.name}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                  className="stack-md"
                >
                  <div className="row-between">
                    <h3 className="t-title-2">{activeCondition.name}</h3>
                    <span className={`status-pill ${activeCondition.tone}`}>
                      Severity: {activeCondition.severity}
                    </span>
                  </div>

                  <p className="t-body t-secondary" style={{ margin: 0 }}>
                    {activeCondition.summary}
                  </p>

                  <div className="stack-xs">
                    <span className="t-footnote" style={{ fontWeight: 600 }}>Common Signs</span>
                    <div className="row-wrap" style={{ gap: '6px' }}>
                      {activeCondition.symptoms.map((sym) => (
                        <span key={sym} className="status-pill status-pill--blue">
                          {sym}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="metric-tile">
                    <span className="t-footnote" style={{ fontWeight: 600 }}>Supportive Care: </span>
                    <span className="t-footnote t-secondary">{activeCondition.care}</span>
                  </div>

                  <div>
                    <Link to={isAuthenticated ? '/scan' : '/register'} className="btn btn--tinted">
                      <span>Check Similar Symptoms</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </SpotlightCard>
          </div>
        </section>

        {/* 6. LOCATION-AWARE DOCTOR CONSULTATION & GOOGLE MAPS HIGHLIGHT */}
        <section id="nearby-care" aria-labelledby="nearby-heading">
          <motion.div {...revealProps(0)}>
            <SpotlightCard>
              <div className="grid-2" style={{ alignItems: 'center' }}>
                <div className="photo-frame">
                  <img
                    src={doctorConsultationImg}
                    alt="Doctor discussing skin layers and care plan on a tablet with a patient"
                    loading="lazy"
                  />
                </div>

                <div className="stack-md">
                  <div className="feature-icon-box">
                    <MapPin size={22} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <h2 id="nearby-heading" className="t-title-1">
                    From digital scan to a local doctor&apos;s desk
                  </h2>
                  <p className="t-body t-secondary" style={{ margin: 0 }}>
                    Every DermaLens report uses the city saved in your account during sign-up to embed
                    Google Maps results for recommended dermatologists, skin clinics, and hospitals —
                    plus a printable report checklist for your appointment.
                  </p>
                  <div className="row-wrap">
                    <Link to={isAuthenticated ? '/scan' : '/register'} className="btn btn--prominent">
                      <span>{isAuthenticated ? 'Start Skin Scan' : 'Create Free Account'}</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link to="/login" className="btn btn--tinted">
                      <Lock size={16} aria-hidden="true" />
                      <span>Sign In</span>
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </section>

        {/* 7. DISCLAIMER + PROPER 4-COLUMN FOOTER */}
        <DisclaimerBanner />

        <SiteFooter />
      </div>
    </AppShell>
  );
}
