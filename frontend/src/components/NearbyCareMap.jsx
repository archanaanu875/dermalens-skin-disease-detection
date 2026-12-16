import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ExternalLink, Navigation, ClipboardList } from 'lucide-react';
import SpotlightCard from './reactbits/SpotlightCard';

/**
 * Displays an embedded Google Maps search and clinic recommendations grounded in
 * the user's saved MongoDB signup/profile location.
 */
export default function NearbyCareMap({
  location = '',
  predictedDisease = '',
  doctorSpecialty = 'Dermatologist',
}) {
  const cleanLocation = String(location || '').trim();
  const specialistLabel = String(doctorSpecialty || 'Dermatologist').trim();
  const [category, setCategory] = useState('specialist'); // 'specialist' | 'clinic' | 'hospital'

  const queryTerm =
    category === 'clinic'
      ? 'Skin Clinic'
      : category === 'hospital'
        ? 'Hospital Dermatology Department'
        : specialistLabel;

  const fullQuery = cleanLocation ? `${queryTerm} near ${cleanLocation}` : queryTerm;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(fullQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
  const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullQuery)}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullQuery)}`;

  return (
    <SpotlightCard>
      <div className="stack-md">
        <div className="row-between">
          <div className="stack-xs">
            <div className="row-wrap" style={{ gap: '8px' }}>
              <MapPin size={20} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
              <h2 className="t-title-3">Nearby Medical Care on Google Maps</h2>
            </div>
            <p className="t-subhead t-secondary" style={{ margin: 0 }}>
              {cleanLocation ? (
                <>
                  Showing <strong>{queryTerm}</strong> options near your saved location:{' '}
                  <strong>{cleanLocation}</strong>
                  {predictedDisease ? ` for ${predictedDisease} follow-up.` : '.'}
                </>
              ) : (
                'No saved location found on your profile yet. Add your city to localize nearby clinics.'
              )}
            </p>
          </div>

          <Link to="/profile" className="btn btn--tinted" style={{ minHeight: '38px', fontSize: '0.875rem' }}>
            {cleanLocation ? 'Update Location' : 'Add Location'}
          </Link>
        </div>

        {/* Apple Segmented Control for Specialist Filter */}
        <div>
          <div className="segmented" role="group" aria-label="Care facility type">
            <button
              type="button"
              aria-pressed={category === 'specialist'}
              onClick={() => setCategory('specialist')}
            >
              {specialistLabel}
            </button>
            <button
              type="button"
              aria-pressed={category === 'clinic'}
              onClick={() => setCategory('clinic')}
            >
              Skin Clinics
            </button>
            <button
              type="button"
              aria-pressed={category === 'hospital'}
              onClick={() => setCategory('hospital')}
            >
              Hospitals
            </button>
          </div>
        </div>

        {/* Embedded Google Map */}
        {cleanLocation && (
          <div
            style={{
              borderRadius: '14px',
              overflow: 'hidden',
              border: '0.5px solid var(--separator)',
              background: 'var(--bg-2)',
            }}
          >
            <iframe
              title={`Google Maps results for ${fullQuery}`}
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{
                width: '100%',
                height: '300px',
                border: 0,
                display: 'block',
              }}
            />
          </div>
        )}

        {/* Action Buttons + Clinical Visit Checklist */}
        <div className="row-wrap no-print">
          <a href={searchUrl} target="_blank" rel="noopener noreferrer" className="btn btn--prominent">
            <ExternalLink size={16} aria-hidden="true" />
            <span>Open in Google Maps</span>
          </a>
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn--tinted">
            <Navigation size={16} aria-hidden="true" />
            <span>Get Directions</span>
          </a>
        </div>

        <div
          style={{
            borderTop: '0.5px solid var(--separator)',
            paddingTop: '12px',
          }}
          className="stack-xs"
        >
          <div className="row-wrap" style={{ gap: '6px' }}>
            <ClipboardList size={16} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
            <span className="t-footnote" style={{ fontWeight: 600 }}>
              What to bring to your appointment
            </span>
          </div>
          <ul style={{ margin: 0, paddingLeft: '20px' }} className="stack-xs t-footnote t-secondary">
            <li>Print or show this DermaLens preliminary report and original photo.</li>
            <li>Note when symptoms started, any itching/pain, and known triggers.</li>
            <li>Bring names of any creams, soaps, or medications already applied.</li>
          </ul>
        </div>
      </div>
    </SpotlightCard>
  );
}
