import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';
import { APPLE_EASE } from './MotionPrimitives';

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
    <motion.article
      initial={{ opacity: 0, y: 20, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.52, ease: APPLE_EASE }}
      whileHover={{ y: -3 }}
      className={`trap-card ${className}`.trim()}
    >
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
    </motion.article>
  );
};
