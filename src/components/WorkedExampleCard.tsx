import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { MathFormula, RichMathText, isLikelyPureLatex } from './MathFormula';

export interface WorkedStep {
  label?: string;
  math?: string;
  note: string;
}

export interface InstantDrill {
  problem: string;
  hint?: string;
  answer: string;
  steps?: string[];
}

export interface WorkedExampleCardProps {
  number: number | string;
  title: string;
  problem: string;
  steps: WorkedStep[];
  finalAnswer: string;
  instantDrill?: InstantDrill;
  className?: string;
}

const SmartMathValue: React.FC<{ value: string; display?: boolean }> = ({
  value,
  display = false,
}) => {
  if (isLikelyPureLatex(value)) {
    return <MathFormula math={value} display={display} />;
  }
  return <RichMathText text={value} />;
};

export const WorkedExampleCard: React.FC<WorkedExampleCardProps> = ({
  number,
  title,
  problem,
  steps,
  finalAnswer,
  instantDrill,
  className = '',
}) => {
  const [mode, setMode] = useState<'example' | 'drill'>('example');
  const [revealedCount, setRevealedCount] = useState(0);
  const [showDrillHint, setShowDrillHint] = useState(false);
  const [showDrillSolution, setShowDrillSolution] = useState(false);

  const allRevealed = revealedCount >= steps.length;

  return (
    <article className={`worked-card ${className}`.trim()}>
      <div className="worked-card-header">
        <div className="worked-card-heading">
          <span className="worked-num-badge">Example {number}</span>
          <h3 className="worked-title">{title}</h3>
        </div>

        {instantDrill && (
          <div className="apple-segmented" role="tablist" aria-label="Example mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'example'}
              className={`apple-segmented-btn ${mode === 'example' ? 'is-active' : ''}`}
              onClick={() => setMode('example')}
            >
              Worked Example
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'drill'}
              className={`apple-segmented-btn ${mode === 'drill' ? 'is-active' : ''}`}
              onClick={() => setMode('drill')}
            >
              Instant Drill
            </button>
          </div>
        )}
      </div>

      {mode === 'example' ? (
        <div className="worked-body">
          <div className="worked-problem-box">
            <RichMathText text={problem} />
          </div>

          {revealedCount > 0 && (
            <div className="worked-steps">
              {steps.slice(0, revealedCount).map((step, idx) => (
                <div key={idx} className="worked-step">
                  <div className="worked-step-index">{idx + 1}</div>
                  <div className="worked-step-content">
                    {step.label && (
                      <span className="worked-step-label">{step.label}</span>
                    )}
                    {step.math && (
                      <div className="worked-step-math">
                        {step.math.includes('$') ? (
                          <RichMathText text={step.math} />
                        ) : (
                          <MathFormula math={step.math} />
                        )}
                      </div>
                    )}
                    <div className="worked-step-note">
                      <RichMathText text={step.note} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {allRevealed && (
            <div className="worked-answer-box">
              <CheckCircle2 size={18} color="#1d8348" />
              <span className="worked-answer-tag">Final Answer</span>
              <SmartMathValue value={finalAnswer} />
            </div>
          )}

          <div className="worked-actions">
            {!allRevealed && (
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--primary"
                onClick={() => setRevealedCount((c) => Math.min(steps.length, c + 1))}
              >
                <span>
                  {revealedCount === 0
                    ? `Reveal Step 1 of ${steps.length}`
                    : `Reveal Next Step (${revealedCount + 1}/${steps.length})`}
                </span>
                <ChevronRight size={16} />
              </button>
            )}

            {!allRevealed && (
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--secondary"
                onClick={() => setRevealedCount(steps.length)}
              >
                <Eye size={15} />
                <span>Show All Steps</span>
              </button>
            )}

            {revealedCount > 0 && (
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--secondary"
                onClick={() => setRevealedCount(0)}
              >
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            )}

            {instantDrill && allRevealed && (
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--primary"
                onClick={() => setMode('drill')}
              >
                <span>Try Instant Drill</span>
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      ) : (
        instantDrill && (
          <div className="worked-body">
            <div className="worked-problem-box">
              <RichMathText text={instantDrill.problem} />
            </div>

            {showDrillHint && instantDrill.hint && (
              <div className="drill-hint-box">
                <strong style={{ marginRight: 6, color: '#b25000' }}>Hint:</strong>
                <RichMathText text={instantDrill.hint} />
              </div>
            )}

            {showDrillSolution && (
              <>
                {instantDrill.steps && instantDrill.steps.length > 0 && (
                  <div className="worked-steps">
                    {instantDrill.steps.map((line, i) => (
                      <div key={i} className="worked-step">
                        <div className="worked-step-index">{i + 1}</div>
                        <div className="worked-step-content">
                          <SmartMathValue value={line} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="worked-answer-box">
                  <CheckCircle2 size={18} color="#1d8348" />
                  <span className="worked-answer-tag">Drill Answer</span>
                  <SmartMathValue value={instantDrill.answer} />
                </div>
              </>
            )}

            <div className="worked-actions">
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--primary"
                onClick={() => setShowDrillSolution((v) => !v)}
              >
                <Eye size={15} />
                <span>{showDrillSolution ? 'Hide Solution' : 'Reveal Solution'}</span>
              </button>

              {instantDrill.hint && (
                <button
                  type="button"
                  className="apple-pill-btn apple-pill-btn--secondary"
                  onClick={() => setShowDrillHint((v) => !v)}
                >
                  <Lightbulb size={15} />
                  <span>{showDrillHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>
              )}
            </div>
          </div>
        )
      )}
    </article>
  );
};
