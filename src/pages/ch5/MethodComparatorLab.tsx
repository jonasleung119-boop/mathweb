import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { InteractiveLabShell, MathFormula, RichMathText } from '../../components';
import { METHOD_COMPARISON_SYSTEMS, type SolverStep } from './ch5Data';

type ViewMode = 'compare' | 'substitution' | 'elimination';

export const MethodComparatorLab: React.FC = () => {
  const [systemIdx, setSystemIdx] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('compare');
  const [stepCount, setStepCount] = useState(4);

  const system = METHOD_COMPARISON_SYSTEMS[systemIdx];
  const maxSteps = Math.max(
    system.substitutionSteps.length,
    system.eliminationSteps.length
  );

  const handleSelectSystem = (idx: number) => {
    setSystemIdx(idx);
    setStepCount(1);
  };

  const renderMethodColumn = (
    methodKey: 'substitution' | 'elimination',
    title: string,
    speedTag: string,
    steps: SolverStep[]
  ) => {
    const isRecommended = system.recommended === methodKey;
    return (
      <div
        className={`ch5-method-col ${isRecommended ? 'ch5-method-col--recommended' : ''}`}
      >
        <div className="ch5-method-col-head">
          <h4 className="ch5-method-name">{title}</h4>
          <div className="ch5-pill-row">
            {isRecommended && (
              <span className="ch5-badge ch5-badge--dark-accent">
                <Sparkles size={12} />
                Faster Choice
              </span>
            )}
            <span
              className={`ch5-badge ${
                isRecommended ? 'ch5-badge--dark-green' : 'ch5-badge--dark-cyan'
              }`}
            >
              {speedTag}
            </span>
          </div>
        </div>

        <div className="ch5-solver-steps">
          {steps.map((step, idx) => {
            const stepNum = idx + 1;
            const isRevealed = stepNum <= stepCount;
            const isActive = stepNum === stepCount;
            return (
              <div
                key={idx}
                className={`ch5-solver-step ${
                  isActive ? 'ch5-solver-step--active' : ''
                } ${!isRevealed ? 'ch5-solver-step--dim' : ''}`}
              >
                <span className="ch5-solver-idx">{stepNum}</span>
                <div style={{ minWidth: 0 }}>
                  <div className="ch5-solver-step-title">{step.title}</div>
                  {isRevealed ? (
                    <>
                      <div className="ch5-solver-step-math">
                        <MathFormula math={step.math} />
                      </div>
                      <div className="ch5-solver-step-note">
                        <RichMathText text={step.note} />
                      </div>
                    </>
                  ) : (
                    <div className="ch5-solver-step-note">
                      Tap “Next Step” to reveal this stage…
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const controls = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="ch5-studio-toolbar">
        <div className="apple-control-group">
          <span className="apple-control-label">Choose a Worksheet System</span>
          <div className="ch5-preset-bar" role="group" aria-label="Worksheet systems">
            {METHOD_COMPARISON_SYSTEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`apple-chip ${systemIdx === idx ? 'is-active' : ''}`}
                onClick={() => handleSelectSystem(idx)}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="apple-control-group">
          <span className="apple-control-label">View Mode</span>
          <div className="apple-segmented" role="tablist" aria-label="Solver view mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'compare'}
              className={`apple-segmented-btn ${viewMode === 'compare' ? 'is-active' : ''}`}
              onClick={() => setViewMode('compare')}
            >
              Compare Both
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'substitution'}
              className={`apple-segmented-btn ${viewMode === 'substitution' ? 'is-active' : ''}`}
              onClick={() => setViewMode('substitution')}
            >
              Substitution
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'elimination'}
              className={`apple-segmented-btn ${viewMode === 'elimination' ? 'is-active' : ''}`}
              onClick={() => setViewMode('elimination')}
            >
              Elimination
            </button>
          </div>
        </div>
      </div>

      {/* Step-by-Step Playback Bar */}
      <div className="ch5-playback-bar">
        <div className="ch5-pill-row">
          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--secondary"
            disabled={stepCount <= 1}
            onClick={() => setStepCount((c) => Math.max(1, c - 1))}
          >
            <ChevronLeft size={15} />
            <span>Prev</span>
          </button>
          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--primary"
            disabled={stepCount >= maxSteps}
            onClick={() => setStepCount((c) => Math.min(maxSteps, c + 1))}
          >
            <span>
              {stepCount >= maxSteps ? 'All Steps Revealed' : `Next Step (${stepCount + 1}/${maxSteps})`}
            </span>
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--secondary"
            disabled={stepCount >= maxSteps}
            onClick={() => setStepCount(maxSteps)}
          >
            <Eye size={15} />
            <span>Show All</span>
          </button>
          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--secondary"
            onClick={() => setStepCount(1)}
          >
            <RotateCcw size={15} />
            <span>Step 1</span>
          </button>
        </div>

        <span
          className="tabular-nums"
          style={{ fontSize: '0.82rem', color: 'var(--text-on-dark-muted)', fontWeight: 600 }}
        >
          Step {stepCount} of {maxSteps}
        </span>
      </div>

      <div className="ch5-playback-progress" aria-hidden="true">
        <div
          className="ch5-playback-fill"
          style={{ width: `${(stepCount / maxSteps) * 100}%` }}
        />
      </div>
    </div>
  );

  const visual = (
    <div>
      {/* Active System Banner */}
      <div className="ch5-studio-system-banner">
        <div>
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--chapter-accent-dark)',
              marginBottom: 6,
            }}
          >
            {system.wsSource}
          </div>
          <MathFormula math={system.systemLatex} />
        </div>

        <div style={{ maxWidth: 420 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#ffb340',
              marginBottom: 4,
            }}
          >
            <Sparkles size={14} />
            <span>{system.winnerHeadline}</span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: '0.86rem',
              lineHeight: 1.5,
              color: 'var(--text-on-dark-muted)',
            }}
          >
            <RichMathText text={system.winnerReason} />
          </p>
        </div>
      </div>

      {/* Method Columns */}
      <div
        className={`ch5-method-grid ${
          viewMode === 'compare'
            ? 'ch5-method-grid--compare'
            : 'ch5-method-grid--single'
        }`}
      >
        {(viewMode === 'compare' || viewMode === 'substitution') &&
          renderMethodColumn(
            'substitution',
            'Method of Substitution (§5.3A)',
            system.substitutionSpeed,
            system.substitutionSteps
          )}
        {(viewMode === 'compare' || viewMode === 'elimination') &&
          renderMethodColumn(
            'elimination',
            'Method of Elimination (§5.3B)',
            system.eliminationSpeed,
            system.eliminationSteps
          )}
      </div>
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Exact Result</div>
        <div className="apple-readout-val" style={{ fontSize: '1.05rem', color: '#30d158' }}>
          <MathFormula math={system.solutionLatex} />
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">Recommended Method</div>
        <div className="apple-readout-val" style={{ fontSize: '1.05rem', color: '#ffb340' }}>
          {system.recommended === 'substitution' ? 'Substitution (§5.3A)' : 'Elimination (§5.3B)'}
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">Strategy Rule</div>
        <div
          style={{
            fontSize: '0.84rem',
            lineHeight: 1.42,
            color: 'var(--text-on-dark)',
            fontWeight: 500,
          }}
        >
          Unit coefficient (±1) → <strong>Substitution</strong> · Matching or larger coefficients →{' '}
          <strong>Elimination</strong>
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 2 · Algebraic Strategy Comparator"
      title="Substitution vs. Elimination Studio"
      subtitle="Step through four authentic Oxford Book 2A systems side by side to see why picking the right algebraic method eliminates messy fractions and cuts solving time in half."
      theme="dark"
      layout="stacked"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
