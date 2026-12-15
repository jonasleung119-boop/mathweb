import React from 'react';
import { motion } from 'framer-motion';
import { APPLE_EASE } from './MotionPrimitives';

export interface SectionBandProps {
  id?: string;
  variant?: 'white' | 'gray' | 'dark';
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
  children: React.ReactNode;
}

export const SectionBand: React.FC<SectionBandProps> = ({
  id,
  variant = 'white',
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className = '',
  children,
}) => {
  const hasHeader = Boolean(eyebrow || title || subtitle);

  return (
    <section
      id={id}
      className={`section-band band-${variant} ${className}`.trim()}
    >
      <div className="apple-container">
        {hasHeader && (
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: APPLE_EASE }}
            className={`section-header ${
              align === 'center' ? 'section-header--center' : ''
            }`.trim()}
          >
            {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
            {title && <h2 className="section-title">{title}</h2>}
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </motion.header>
        )}
        {children}
      </div>
    </section>
  );
};
