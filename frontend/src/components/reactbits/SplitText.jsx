import { motion, useReducedMotion } from 'motion/react';

/**
 * React Bits-inspired SplitText adapted to Apple HIG motion timing (0.35s, [0.32, 0.72, 0, 1])
 * with automatic fallback when prefers-reduced-motion is enabled.
 */
export default function SplitText({
  text = '',
  as: Tag = 'h1',
  className = '',
  delay = 0.035,
}) {
  const shouldReduceMotion = useReducedMotion();
  const words = String(text).split(' ').filter(Boolean);

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: idx * delay,
            ease: [0.32, 0.72, 0, 1],
          }}
          style={{ display: 'inline-block', marginRight: idx < words.length - 1 ? '0.28em' : 0 }}
          aria-hidden="true"
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
