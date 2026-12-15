import React from 'react';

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
          <header
            className={`section-header ${
              align === 'center' ? 'section-header--center' : ''
            }`.trim()}
          >
            {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
            {title && <h2 className="section-title">{title}</h2>}
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
};
