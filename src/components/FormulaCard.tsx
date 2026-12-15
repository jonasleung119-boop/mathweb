import React from 'react';
import { MathFormula, RichMathText, isLikelyPureLatex } from './MathFormula';
import { APPLE_EASE, SpotlightSurface } from './MotionPrimitives';

export interface FormulaCardProps {
  badge?: string;
  title: string;
  formula: string;
  explanation: string;
  example?: string;
  variant?: 'light' | 'tinted' | 'dark';
  className?: string;
}

export const FormulaCard: React.FC<FormulaCardProps> = ({
  badge,
  title,
  formula,
  explanation,
  example,
  variant = 'light',
  className = '',
}) => {
  return (
    <SpotlightSurface
      hoverLift
      initial={{ opacity: 0, y: 20, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: APPLE_EASE }}
      className={`bento-card bento-${variant} formula-card ${className}`.trim()}
    >
      {badge && (
        <div className="formula-card-top">
          <span className="formula-badge">{badge}</span>
        </div>
      )}
      <h3 className="formula-title">{title}</h3>
      <div className="formula-display-box">
        <MathFormula math={formula} display />
      </div>
      <p className="formula-explanation">
        <RichMathText text={explanation} />
      </p>
      {example && (
        <div className="formula-example">
          <span className="formula-example-label">Example</span>
          {isLikelyPureLatex(example) ? (
            <MathFormula math={example} />
          ) : (
            <RichMathText text={example} />
          )}
        </div>
      )}
    </SpotlightSurface>
  );
};
