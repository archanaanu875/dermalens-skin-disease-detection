import { useState } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * React Bits-inspired TiltedCard for clinical skin photo framing.
 * Caps tilt at 5deg and disables automatically when prefers-reduced-motion is set.
 */
export default function TiltedCard({
  imageSrc,
  altText = 'Uploaded skin scan',
  captionText = '',
  className = '',
  maxHeight = 360,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 6).toFixed(2)),
    });
  };

  return (
    <figure
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={`card ${className}`.trim()}
      style={{
        margin: 0,
        padding: '12px',
        transform: shouldReduceMotion
          ? 'none'
          : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.2s cubic-bezier(0.32, 0.72, 0, 1)',
      }}
    >
      <img
        src={imageSrc}
        alt={altText}
        style={{
          display: 'block',
          width: '100%',
          maxHeight: `${maxHeight}px`,
          objectFit: 'cover',
          borderRadius: '14px',
          background: 'var(--bg-2)',
        }}
      />
      {captionText && (
        <figcaption className="t-footnote t-secondary" style={{ marginTop: '10px', textAlign: 'center' }}>
          {captionText}
        </figcaption>
      )}
    </figure>
  );
}
