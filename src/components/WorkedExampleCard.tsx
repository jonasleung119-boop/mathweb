import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { MathFormula, RichMathText, isLikelyPureLatex } from './MathFormula';
import { APPLE_EASE, APPLE_SPRING_SNAPPY } from './MotionPrimitives';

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
  const segId = useId();
  const [mode, setMode] = useState<'example' | 'drill'>('example');
  const [revealedCount, setRevealedCount] = useState(0);
  const [showDrillHint, setShowDrillHint] = useState(false);
  const [showDrillSolution, setShowDrillSolution] = useState(false);

  const allRevealed = revealedCount >= steps.length;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: APPLE_EASE }}
      className={`worked-card ${className}`.trim()}
    >
      <div className="worked-card-header">
        <div className="worked-card-heading">
          <span className="worked-num-badge">Example {number}</span>
          <h3 className="worked-title">{title}</h3>
        </div>

        {instantDrill && (
          <div className="apple-segmented apple-segmented--motion" role="tablist" aria-label="Example mode">
            {(['example', 'drill'] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`apple-segmented-btn ${active ? 'is-active' : ''}`}
                  onClick={() => setMode(tab)}
                >
                  {active && (
                    <motion.span
                      layoutId={`worked-seg-${segId}`}
                      className="apple-segmented-pill"
                      transition={APPLE_SPRING_SNAPPY}
                      aria-hidden="true"
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>
                    {tab === 'example' ? 'Worked Example' : 'Instant Drill'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {mode === 'example' ? (
          <motion.div
            key="example"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: APPLE_EASE }}
            className="worked-body"
          >
            <div className="worked-problem-box">
              <RichMathText text={problem} />
            </div>

            {revealedCount > 0 && (
              <div className="worked-steps">
                <AnimatePresence initial={false}>
                  {steps.slice(0, revealedCount).map((step, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 12, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.34, ease: APPLE_EASE }}
                      className="worked-step"
                    >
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
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            <AnimatePresence>
              {allRevealed && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.36, ease: APPLE_EASE }}
                  className="worked-answer-box"
                >
                  <CheckCircle2 size={18} color="#1d8348" />
                  <span className="worked-answer-tag">Final Answer</span>
                  <SmartMathValue value={finalAnswer} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="worked-actions">
              {!allRevealed && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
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
                </motion.button>
              )}

              {!allRevealed && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  className="apple-pill-btn apple-pill-btn--secondary"
                  onClick={() => setRevealedCount(steps.length)}
                >
                  <Eye size={15} />
                  <span>Show All Steps</span>
                </motion.button>
              )}

              {revealedCount > 0 && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  className="apple-pill-btn apple-pill-btn--secondary"
                  onClick={() => setRevealedCount(0)}
                >
                  <RotateCcw size={15} />
                  <span>Reset</span>
                </motion.button>
              )}

              {instantDrill && allRevealed && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  className="apple-pill-btn apple-pill-btn--primary"
                  onClick={() => setMode('drill')}
                >
                  <span>Try Instant Drill</span>
                  <ChevronRight size={16} />
                </motion.button>
              )}
            </div>
          </motion.div>
        ) : (
          instantDrill && (
            <motion.div
              key="drill"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: APPLE_EASE }}
              className="worked-body"
            >
              <div className="worked-problem-box">
                <RichMathText text={instantDrill.problem} />
              </div>

              <AnimatePresence>
                {showDrillHint && instantDrill.hint && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: APPLE_EASE }}
                    className="drill-hint-box"
                  >
                    <strong style={{ marginRight: 6, color: '#b25000' }}>Hint:</strong>
                    <RichMathText text={instantDrill.hint} />
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showDrillSolution && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.32, ease: APPLE_EASE }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                  >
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
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="worked-actions">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  className="apple-pill-btn apple-pill-btn--primary"
                  onClick={() => setShowDrillSolution((v) => !v)}
                >
                  <Eye size={15} />
                  <span>{showDrillSolution ? 'Hide Solution' : 'Reveal Solution'}</span>
                </motion.button>

                {instantDrill.hint && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    className="apple-pill-btn apple-pill-btn--secondary"
                    onClick={() => setShowDrillHint((v) => !v)}
                  >
                    <Lightbulb size={15} />
                    <span>{showDrillHint ? 'Hide Hint' : 'Show Hint'}</span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </motion.article>
  );
};
