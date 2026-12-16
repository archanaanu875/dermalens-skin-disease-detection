import { useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * React Bits-inspired SpotlightCard rendered on opaque Apple semantic content surface (--bg-cell).
 * Never uses Liquid Glass blur in the content layer (apple-design liquid-glass.md).
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(0, 113, 236, 0.09)',
  style = {},
}) {
  const cardRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handlePointerMove = (e) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`card ${className}`.trim()}
      style={{
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          style={{
            pointerEvents: 'none',
            position: 'absolute',
            inset: 0,
            opacity: pos.active ? 1 : 0,
            transition: 'opacity 0.25s ease-out',
            background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
          }}
        />
      )}
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
