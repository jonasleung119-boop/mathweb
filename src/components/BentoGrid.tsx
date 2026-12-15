import React from 'react';
import { APPLE_EASE, SpotlightSurface } from './MotionPrimitives';

export interface BentoGridProps {
  cols?: 2 | 3;
  className?: string;
  children: React.ReactNode;
}

export const BentoGrid: React.FC<BentoGridProps> = ({
  cols = 2,
  className = '',
  children,
}) => {
  return (
    <div className={`bento-grid bento-cols-${cols} ${className}`.trim()}>
      {children}
    </div>
  );
};

export interface BentoCardProps {
  variant?: 'light' | 'tinted' | 'dark';
  span?: 1 | 2;
  className?: string;
  children: React.ReactNode;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  variant = 'light',
  span = 1,
  className = '',
  children,
}) => {
  return (
    <SpotlightSurface
      hoverLift
      initial={{ opacity: 0, y: 20, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: APPLE_EASE }}
      className={`bento-card bento-${variant} ${
        span === 2 ? 'bento-span-2' : ''
      } ${className}`.trim()}
    >
      {children}
    </SpotlightSurface>
  );
};
