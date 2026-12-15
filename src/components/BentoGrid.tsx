import React from 'react';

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
    <div
      className={`bento-card bento-${variant} ${
        span === 2 ? 'bento-span-2' : ''
      } ${className}`.trim()}
    >
      {children}
    </div>
  );
};
