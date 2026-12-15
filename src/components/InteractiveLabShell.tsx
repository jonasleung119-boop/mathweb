import React from 'react';
import { motion } from 'framer-motion';
import { APPLE_EASE } from './MotionPrimitives';

export interface InteractiveLabShellProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  theme?: 'dark' | 'light';
  layout?: 'split' | 'stacked';
  controls: React.ReactNode;
  visual: React.ReactNode;
  readout?: React.ReactNode;
  className?: string;
}

export const InteractiveLabShell: React.FC<InteractiveLabShellProps> = ({
  eyebrow,
  title,
  subtitle,
  theme = 'dark',
  layout = 'split',
  controls,
  visual,
  readout,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.62, ease: APPLE_EASE }}
      className={`lab-shell lab-shell--${theme} ${className}`.trim()}
    >
      <div className="lab-shell-top-glow" aria-hidden="true" />
      <div className="lab-shell-header">
        {eyebrow && <span className="lab-shell-eyebrow">{eyebrow}</span>}
        <h3 className="lab-shell-title">{title}</h3>
        {subtitle && <p className="lab-shell-subtitle">{subtitle}</p>}
      </div>

      <div className={`lab-shell-body lab-shell-body--${layout}`}>
        <div className="lab-shell-controls">{controls}</div>
        <div className="lab-shell-visual">{visual}</div>
      </div>

      {readout && <div className="lab-shell-readout">{readout}</div>}
    </motion.div>
  );
};
