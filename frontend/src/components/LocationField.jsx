import { useState } from 'react';
import { MapPin, ExternalLink, Loader2 } from 'lucide-react';

/**
 * Reusable City/Location field for Sign Up and Profile with optional browser geolocation
 * reverse-geocoding and a direct Google Maps verification link.
 */
export default function LocationField({
  id = 'location-input',
  name = 'location',
  value,
  onChange,
  placeholder = 'Bengaluru, India',
  required = true,
}) {
  const [detecting, setDetecting] = useState(false);
  const [geoMessage, setGeoMessage] = useState('');

  const handleDetectLocation = () => {
    setGeoMessage('');
    if (!window.isSecureContext || !navigator.geolocation) {
      setGeoMessage('Enter your city or area manually (GPS detect requires HTTPS).');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const addr = data?.address || {};
          const parts = [
            addr.suburb || addr.neighbourhood || addr.town || addr.city || addr.county,
            addr.state,
            addr.country,
          ].filter(Boolean);
          const formatted = parts.length
            ? [...new Set(parts)].join(', ')
            : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          onChange({ target: { name, value: formatted } });
        } catch {
          setGeoMessage('Could not resolve address automatically. Please type your city.');
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setGeoMessage('Location permission denied. Please enter your city manually.');
        setDetecting(false);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const trimmed = String(value || '').trim();
  const mapsVerifyUrl = trimmed
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`
    : '';

  return (
    <div className="stack-xs">
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          id={id}
          name={name}
          type="text"
          required={required}
          className="field"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={detecting}
          className="btn btn--tinted"
          aria-label="Detect current city"
          style={{ padding: '0 14px', flexShrink: 0 }}
        >
          {detecting ? (
            <Loader2 size={16} aria-hidden="true" />
          ) : (
            <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{detecting ? 'Locating…' : 'Detect'}</span>
        </button>
      </div>

      {geoMessage && (
        <span className="t-caption-1 t-secondary" role="status">
          {geoMessage}
        </span>
      )}

      {mapsVerifyUrl && (
        <a
          href={mapsVerifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="t-caption-1 t-accent"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            textDecoration: 'none',
            alignSelf: 'flex-start',
          }}
        >
          <span>Verify &ldquo;{trimmed}&rdquo; on Google Maps</span>
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
