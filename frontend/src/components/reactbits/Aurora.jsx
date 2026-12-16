import { motion, useReducedMotion } from 'motion/react';

/**
 * React Bits-inspired Aurora ambient backdrop adapted for Apple HIG:
 * soft clinical blue/teal luminance drifting gently beneath the content layer,
 * automatically static when prefers-reduced-motion is enabled.
 */
export default function Aurora({ className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        borderRadius: 'inherit',
      }}
    >
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: ['-6%', '8%', '-4%', '-6%'],
                y: ['-8%', '6%', '10%', '-8%'],
                scale: [1, 1.08, 0.96, 1],
              }
        }
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          position: 'absolute',
          top: '-30%',
          left: '-10%',
          width: '62%',
          height: '95%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(0, 113, 236, 0.16) 0%, rgba(0, 113, 236, 0.04) 55%, transparent 75%)',
          filter: 'blur(28px)',
        }}
      />

      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: ['6%', '-8%', '4%', '6%'],
                y: ['8%', '-6%', '4%', '8%'],
                scale: [1, 0.94, 1.06, 1],
              }
        }
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          position: 'absolute',
          bottom: '-28%',
          right: '-8%',
          width: '58%',
          height: '90%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(48, 209, 88, 0.12) 0%, rgba(10, 132, 255, 0.05) 55%, transparent 76%)',
          filter: 'blur(32px)',
        }}
      />
    </div>
  );
}
