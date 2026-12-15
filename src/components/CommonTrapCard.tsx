import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';

export interface CommonTrapCardProps {
  title: string;
  wrongLatex: string;
  wrongNote: string;
  rightLatex: string;
  rightNote: string;
  why: string;
  className?: string;
}

const TrapFormula: React.FC<{ value: string }> = ({ value }) => {
  if (value.includes('$')) {
    return <RichMathText text={value} />;
  }
  return <MathFormula math={value} />;
};

export const CommonTrapCard: React.FC<CommonTrapCardProps> = ({
  title,
  wrongLatex,
  wrongNote,
  rightLatex,
  rightNote,
  why,
  className = '',
}) => {
  return (
    <article className={`trap-card ${className}`.trim()}>
      <div className="trap-header">
        <h3 className="trap-title">{title}</h3>
      </div>

      <div className="trap-compare">
        <div className="trap-side trap-side--wrong">
          <span className="trap-side-badge">
            <XCircle size={15} />
            Common Mistake
          </span>
          <div className="trap-math">
            <TrapFormula value={wrongLatex} />
          </div>
          <p className="trap-note">
            <RichMathText text={wrongNote} />
          </p>
        </div>

        <div className="trap-side trap-side--right">
          <span className="trap-side-badge">
            <CheckCircle2 size={15} />
            Correct Way
          </span>
          <div className="trap-math">
            <TrapFormula value={rightLatex} />
          </div>
          <p className="trap-note">
            <RichMathText text={rightNote} />
          </p>
        </div>
      </div>

      <div className="trap-why">
        <span className="trap-why-label">Key Takeaway:</span>
        <RichMathText text={why} />
      </div>
    </article>
  );
};
