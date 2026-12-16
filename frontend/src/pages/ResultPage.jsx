import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Stethoscope,
  Printer,
  ScanLine,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Info,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';
import NearbyCareMap from '../components/NearbyCareMap';
import SplitText from '../components/reactbits/SplitText';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import TiltedCard from '../components/reactbits/TiltedCard';

export default function ResultPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [payload, setPayload] = useState(null);
  const [loadedId, setLoadedId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    axiosClient
      .get(`/scans/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setError('');
        setPayload(data);
        setLoadedId(id);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load scan report.');
        setLoadedId(id);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const loading = loadedId !== id;

  if (loading) {
    return (
      <AppShell title="Scan Report">
        <div className="card" role="status" aria-live="polite">
          Loading scan report…
        </div>
      </AppShell>
    );
  }

  if (error || !payload?.scan) {
    return (
      <AppShell title="Scan Report">
        <div className="card stack-md">
          <div role="alert" className="status-pill status-pill--red" style={{ alignSelf: 'flex-start' }}>
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{error || 'Report not found.'}</span>
          </div>
          <div>
            <Link to="/history" className="btn btn--tinted">Back to History</Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const { scan, disease, recommendation } = payload;
  const ai = scan.aiResponse || {};

  const severity = disease?.severity || ai.severity || 'varies';
  const severityTone =
    severity === 'severe'
      ? 'status-pill--red'
      : severity === 'moderate'
        ? 'status-pill--orange'
        : 'status-pill--green';

  const symptoms = disease?.symptoms?.length ? disease.symptoms : ai.symptoms || [];
  const causes = disease?.causes?.length ? disease.causes : ai.causes || [];
  const affectedAreas = disease?.affectedAreas?.length ? disease.affectedAreas : ai.affectedAreas || [];
  const description = disease?.description || ai.description || '';

  const precautions = recommendation?.precautions?.length ? recommendation.precautions : ai.precautions || [];
  const homeCare = recommendation?.homeCare?.length ? recommendation.homeCare : ai.homeCare || [];
  const nextSteps = recommendation?.nextSteps?.length ? recommendation.nextSteps : ai.nextSteps || [];
  const consultDoctor = recommendation?.consultDoctor ?? ai.consultDoctor ?? true;

  return (
    <AppShell title="Scan Report">
      <div className="stack-lg">
        {/* Header Summary */}
        <div className="row-between">
          <div className="stack-xs">
            <span className="t-footnote t-secondary">
              Report ID: {scan._id} • {new Date(scan.createdAt).toLocaleString()}
            </span>
            <SplitText
              as="h1"
              text={scan.predictedDisease || 'Preliminary Skin Assessment'}
              className="t-title-1"
            />
          </div>

          <div className="row-wrap no-print">
            <button type="button" onClick={() => window.print()} className="btn btn--tinted">
              <Printer size={16} aria-hidden="true" />
              <span>Print Report</span>
            </button>
            <Link to="/scan" className="btn btn--prominent">
              <ScanLine size={16} aria-hidden="true" />
              <span>Start New Scan</span>
            </Link>
          </div>
        </div>

        {/* Status Badges (Icon + Text per accessibility.md) */}
        <div className="row-wrap">
          {scan.confidence !== null && scan.confidence !== undefined && (
            <span className="status-pill status-pill--blue">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Estimated Confidence: {scan.confidence}%</span>
            </span>
          )}
          <span className={`status-pill ${severityTone}`}>
            <Info size={14} aria-hidden="true" />
            <span>Severity: {severity}</span>
          </span>
          {scan.keyUsed && scan.keyUsed !== 'none' && (
            <span className="status-pill status-pill--green">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Processed via Gemini ({scan.keyUsed})</span>
            </span>
          )}
        </div>

        {/* Image + Consult Doctor Callout */}
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <TiltedCard
            imageSrc={scan.imageUrl}
            altText={scan.predictedDisease || 'Uploaded skin scan'}
            captionText="Uploaded scan image"
          />

          <div className="stack-md">
            {consultDoctor && (
              <div
                className="card"
                style={{ borderColor: 'var(--orange)' }}
                role="region"
                aria-label="Doctor consultation advice"
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Stethoscope size={22} style={{ color: 'var(--orange)', flexShrink: 0 }} aria-hidden="true" />
                  <div className="stack-xs">
                    <h2 className="t-headline">Consult a Qualified Doctor</h2>
                    <p className="t-subhead t-secondary" style={{ margin: 0 }}>
                      Please schedule an in-person evaluation with a dermatologist or healthcare
                      professional for a confirmed diagnosis and safe treatment plan.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <SpotlightCard>
              <div className="stack-sm">
                <h2 className="t-title-3">Condition Overview</h2>
                <p className="t-body t-secondary" style={{ margin: 0 }}>
                  {description || 'Preliminary educational summary generated for this scan.'}
                </p>
                {affectedAreas.length > 0 && (
                  <p className="t-footnote t-secondary" style={{ margin: 0 }}>
                    <strong>Commonly affected areas:</strong> {affectedAreas.join(', ')}
                  </p>
                )}
              </div>
            </SpotlightCard>
          </div>
        </div>

        {/* Module 5: Disease Information */}
        <div className="grid-2">
          <SpotlightCard>
            <div className="stack-sm">
              <h2 className="t-title-3">Typical Symptoms</h2>
              {symptoms.length ? (
                <ul style={{ margin: 0, paddingLeft: '20px' }} className="stack-xs t-subhead t-secondary">
                  {symptoms.map((item, idx) => <li key={idx}>{item}</li>)}
                </ul>
              ) : (
                <p className="t-subhead t-secondary" style={{ margin: 0 }}>No specific symptoms listed.</p>
              )}
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <div className="stack-sm">
              <h2 className="t-title-3">Possible Causes & Triggers</h2>
              {causes.length ? (
                <ul style={{ margin: 0, paddingLeft: '20px' }} className="stack-xs t-subhead t-secondary">
                  {causes.map((item, idx) => <li key={idx}>{item}</li>)}
                </ul>
              ) : (
                <p className="t-subhead t-secondary" style={{ margin: 0 }}>No causes listed.</p>
              )}
            </div>
          </SpotlightCard>
        </div>

        {/* Module 6: Diagnosis Recommendations */}
        <div className="grid-3">
          <SpotlightCard>
            <div className="stack-sm">
              <h2 className="t-headline">Precautions</h2>
              <ul style={{ margin: 0, paddingLeft: '18px' }} className="stack-xs t-subhead t-secondary">
                {precautions.map((item, idx) => <li key={idx}>{item}</li>)}
              </ul>
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <div className="stack-sm">
              <h2 className="t-headline">Gentle Home Care</h2>
              <ul style={{ margin: 0, paddingLeft: '18px' }} className="stack-xs t-subhead t-secondary">
                {homeCare.map((item, idx) => <li key={idx}>{item}</li>)}
              </ul>
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <div className="stack-sm">
              <h2 className="t-headline">Recommended Next Steps</h2>
              <ul style={{ margin: 0, paddingLeft: '18px' }} className="stack-xs t-subhead t-secondary">
                {nextSteps.map((item, idx) => <li key={idx}>{item}</li>)}
              </ul>
            </div>
          </SpotlightCard>
        </div>

        {/* Google Maps Nearby Care using user's DB signup/profile location */}
        <NearbyCareMap
          location={payload.userLocation || user?.location}
          predictedDisease={scan.predictedDisease}
          doctorSpecialty={ai.doctorSpecialty || 'Dermatologist'}
        />

        <DisclaimerBanner />
      </div>
    </AppShell>
  );
}
