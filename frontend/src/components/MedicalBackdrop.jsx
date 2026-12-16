import { motion, useReducedMotion } from 'motion/react';

/**
 * MotionSites-inspired medical ambient backdrop:
 * layered clinical cyan/teal & mint-emerald mesh gradients + subtle medical grid
 * behind frosted glassmorphism cards across every route.
 */
export default function MedicalBackdrop() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="medical-backdrop">
      <div className="medical-grid-pattern" />

      <motion.div
        className="medical-orb medical-orb--primary"
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: ['-4%', '7%', '-2%', '-4%'],
                y: ['-6%', '5%', '-3%', '-6%'],
                scale: [1, 1.09, 0.96, 1],
              }
        }
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="medical-orb medical-orb--mint"
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: ['6%', '-7%', '3%', '6%'],
                y: ['4%', '-8%', '6%', '4%'],
                scale: [1, 0.93, 1.07, 1],
              }
        }
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="medical-orb medical-orb--indigo"
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: ['-3%', '5%', '-4%', '-3%'],
                y: ['5%', '-4%', '3%', '5%'],
              }
        }
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
