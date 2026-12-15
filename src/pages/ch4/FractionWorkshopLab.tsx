import React, { useState } from 'react';
import {
  ArrowDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { InteractiveLabShell, MathFormula, RichMathText } from '../../components';

interface WorkshopStage {
  shortLabel: string;
  moveBadge: string;
  latex: string;
  whyLegal: string;
  isFinal?: boolean;
}

interface NumericCheckCase {
  label: string;
  origDisplay: string;
  valueDisplay: string;
  decimalDisplay: string;
}

interface WorkshopOperation {
  id: string;
  tabLabel: string;
  tag: string;
  sourceRef: string;
  originalLatex: string;
  restrictionLatex: string;
  stages: WorkshopStage[];
  numericChecks: NumericCheckCase[];
}

const OPERATIONS: WorkshopOperation[] = [
  {
    id: 'factorize',
    tabLabel: 'Simplify by Factorizing',
    tag: '§4.1A Grouping',
    sourceRef: 'WS 4A Q16a',
    originalLatex: '\\dfrac{x^2 + xy + 4x + 4y}{2(x + 4)}',
    restrictionLatex: 'x \\neq -4',
    stages: [
      {
        shortLabel: 'Original',
        moveBadge: 'Inspect Expression',
        latex: '\\dfrac{x^2 + xy + 4x + 4y}{2(x + 4)}',
        whyLegal:
          'Never cancel the $4$ or $x$ across addition signs — they are **terms**, not factors. Factorize the 4-term numerator by grouping pairs first.',
      },
      {
        shortLabel: 'Group Pairs',
        moveBadge: 'Group & Extract Pair Factors',
        latex: '\\dfrac{\\textcolor{#38bdf8}{x}(x + y) + \\textcolor{#38bdf8}{4}(x + y)}{2(x + 4)}',
        whyLegal:
          'By the distributive law, $x^2 + xy = x(x + y)$ and $4x + 4y = 4(x + y)$. Both pairs reveal the shared binomial $(x + y)$.',
      },
      {
        shortLabel: 'Cancel Factor',
        moveBadge: 'Factorize & Cancel Common Factor (x + 4)',
        latex: '\\dfrac{(x + y)\\,\\textcolor{#38bdf8}{\\cancel{(x + 4)}}}{2\\,\\textcolor{#38bdf8}{\\cancel{(x + 4)}}}',
        whyLegal:
          'Extracting $(x + y)$ gives $(x + y)(x + 4)$. Because $(x + 4)$ now multiplies the **entire** numerator and denominator, dividing both by $(x + 4)$ is legal for $x \\neq -4$.',
      },
      {
        shortLabel: 'Result',
        moveBadge: 'Simplest Form',
        latex: '\\dfrac{x + y}{2}',
        whyLegal:
          'No common factor remains between $(x + y)$ and $2$. Check the numerical readout below: every single stage evaluates to the exact same value!',
        isFinal: true,
      },
    ],
    numericChecks: [
      { label: 'x = 3, y = 2', origDisplay: '35 / 14', valueDisplay: '5 / 2', decimalDisplay: '2.5' },
      { label: 'x = 1, y = 5', origDisplay: '30 / 10', valueDisplay: '3', decimalDisplay: '3' },
      { label: 'x = 6, y = 4', origDisplay: '100 / 20', valueDisplay: '5', decimalDisplay: '5' },
    ],
  },
  {
    id: 'signflip',
    tabLabel: 'Sign-Flip Cancel',
    tag: '§4.1A Sign-Flip',
    sourceRef: 'WS 4A Ex 2a',
    originalLatex: '\\dfrac{2x^2 - x}{5y(1 - 2x)}',
    restrictionLatex: 'y \\neq 0,\\; x \\neq \\tfrac{1}{2}',
    stages: [
      {
        shortLabel: 'Original',
        moveBadge: 'Spot Reversed Linear Factors',
        latex: '\\dfrac{2x^2 - x}{5y(1 - 2x)}',
        whyLegal:
          'Look ahead: factoring $x$ from $2x^2 - x$ creates $(2x - 1)$, while the denominator holds $(1 - 2x)$ — the exact same terms in reverse subtraction order.',
      },
      {
        shortLabel: 'Factor Top',
        moveBadge: 'Extract H.C.F. x from Numerator',
        latex: '\\dfrac{x\\textcolor{#38bdf8}{(2x - 1)}}{5y\\textcolor{#f472b6}{(1 - 2x)}}',
        whyLegal:
          'Pull out $x$ from both terms on top. Resist cancelling $(2x - 1)$ with $(1 - 2x)$ directly — they are **negatives** of each other, not equal!',
      },
      {
        shortLabel: 'Flip & Cancel',
        moveBadge: 'Apply (1 − 2x) = −(2x − 1) & Cancel',
        latex: '\\dfrac{x\\,\\textcolor{#38bdf8}{\\cancel{(2x - 1)}}}{\\textcolor{#f472b6}{-}5y\\,\\textcolor{#38bdf8}{\\cancel{(2x - 1)}}}',
        whyLegal:
          'Since $(1 - 2x) = -(2x - 1)$, factoring $-1$ out of the denominator aligns the two factors identically so $(2x - 1)$ cancels legally.',
      },
      {
        shortLabel: 'Result',
        moveBadge: 'Simplest Form',
        latex: '-\\dfrac{x}{5y}',
        whyLegal:
          'Bring the negative sign cleanly in front of the fraction bar. One sign-flip saved the entire problem!',
        isFinal: true,
      },
    ],
    numericChecks: [
      { label: 'x = 2, y = 1', origDisplay: '6 / (−15)', valueDisplay: '−2 / 5', decimalDisplay: '−0.4' },
      { label: 'x = 3, y = 2', origDisplay: '15 / (−50)', valueDisplay: '−3 / 10', decimalDisplay: '−0.3' },
      { label: 'x = 5, y = 1', origDisplay: '45 / (−45)', valueDisplay: '−1', decimalDisplay: '−1' },
    ],
  },
  {
    id: 'muldiv',
    tabLabel: 'Multiply / Divide',
    tag: '§4.1B × & ÷',
    sourceRef: 'WS 4A Q13b',
    originalLatex: '\\dfrac{10x - 5y}{xy} \\div \\dfrac{3(y - 2x)}{2y}',
    restrictionLatex: 'x \\neq 0,\\; y \\neq 0,\\; y \\neq 2x',
    stages: [
      {
        shortLabel: 'Original',
        moveBadge: 'Division of Algebraic Fractions',
        latex: '\\dfrac{10x - 5y}{xy} \\div \\dfrac{3(y - 2x)}{2y}',
        whyLegal:
          'Never cancel across a $\\div$ symbol! Convert division into multiplication by the reciprocal of the second fraction first.',
      },
      {
        shortLabel: 'Flip & Factor',
        moveBadge: 'Keep · Change · Flip + Factor 5',
        latex: '\\dfrac{5(2x - y)}{xy} \\times \\dfrac{2y}{3(y - 2x)}',
        whyLegal:
          'Dividing by $\\frac{3(y - 2x)}{2y}$ is identical to multiplying by $\\frac{2y}{3(y - 2x)}$. Extracting $5$ from $10x - 5y$ exposes $(2x - y)$.',
      },
      {
        shortLabel: 'Cross-Cancel',
        moveBadge: 'Sign-Flip (y − 2x) & Cross-Cancel',
        latex: '\\dfrac{5\\,\\textcolor{#38bdf8}{\\cancel{(2x - y)}}}{x\\,\\textcolor{#f472b6}{\\cancel{y}}} \\times \\dfrac{2\\,\\textcolor{#f472b6}{\\cancel{y}}}{\\textcolor{#f472b6}{-}3\\,\\textcolor{#38bdf8}{\\cancel{(2x - y)}}}',
        whyLegal:
          'Rewrite $(y - 2x) = -(2x - y)$. Now both $(2x - y)$ and $y$ appear as pure factors in numerator and denominator, so both cancel legally!',
      },
      {
        shortLabel: 'Result',
        moveBadge: 'Simplest Form',
        latex: '-\\dfrac{10}{3x}',
        whyLegal:
          'Multiply the remaining numerators ($5 \\times 2 = 10$) and denominators ($x \\times (-3) = -3x$) to get $-\\frac{10}{3x}$.',
        isFinal: true,
      },
    ],
    numericChecks: [
      { label: 'x = 2, y = 1', origDisplay: '(15/2) ÷ (−9/2)', valueDisplay: '−5 / 3', decimalDisplay: '−1.667' },
      { label: 'x = 5, y = 4', origDisplay: '(30/20) ÷ (−18/8)', valueDisplay: '−2 / 3', decimalDisplay: '−0.667' },
      { label: 'x = 1, y = 3', origDisplay: '(−5/3) ÷ (3/6)', valueDisplay: '−10 / 3', decimalDisplay: '−3.333' },
    ],
  },
  {
    id: 'addsub',
    tabLabel: 'Add / Sub (L.C.M.)',
    tag: '§4.1B + & −',
    sourceRef: 'WS 4B Q9b',
    originalLatex: '\\dfrac{1}{2k + 1} - \\dfrac{3}{3k - 2}',
    restrictionLatex: 'k \\neq -\\tfrac{1}{2},\\; k \\neq \\tfrac{2}{3}',
    stages: [
      {
        shortLabel: 'Original',
        moveBadge: 'Identify L.C.M. of Denominators',
        latex: '\\dfrac{1}{2k + 1} - \\dfrac{3}{3k - 2}',
        whyLegal:
          'The two linear denominators $(2k + 1)$ and $(3k - 2)$ share no common factor, so their L.C.M. is their product $(2k + 1)(3k - 2)$.',
      },
      {
        shortLabel: 'Expand to L.C.M.',
        moveBadge: 'Build Equivalent Fractions',
        latex: '\\dfrac{1\\cdot\\textcolor{#38bdf8}{(3k - 2)}}{(2k + 1)\\textcolor{#38bdf8}{(3k - 2)}} - \\dfrac{3\\cdot\\textcolor{#f472b6}{(2k + 1)}}{\\textcolor{#f472b6}{(2k + 1)}(3k - 2)}',
        whyLegal:
          'Multiplying top and bottom by the same non-zero factor equals multiplying by $1$, keeping each fraction unchanged while matching their denominators.',
      },
      {
        shortLabel: 'Bracket Minus',
        moveBadge: 'Combine Numerators with Protective Brackets',
        latex: '\\dfrac{(3k - 2)\\,\\textcolor{#f472b6}{-\\,(6k + 3)}}{(2k + 1)(3k - 2)}',
        whyLegal:
          'Wrap $3(2k + 1) = (6k + 3)$ in brackets! Subtracting the entire second fraction distributes the minus sign to **both** $+6k$ and $+3$.',
      },
      {
        shortLabel: 'Result',
        moveBadge: 'Simplest Form',
        latex: '\\dfrac{3k - 2 - 6k - 3}{(2k + 1)(3k - 2)} = \\dfrac{-3k - 5}{(2k + 1)(3k - 2)}',
        whyLegal:
          'Collect like terms ($3k - 6k = -3k$, $-2 - 3 = -5$). Leave the denominator in factorized form $(2k + 1)(3k - 2)$.',
        isFinal: true,
      },
    ],
    numericChecks: [
      { label: 'k = 2', origDisplay: '1/5 − 3/4', valueDisplay: '−11 / 20', decimalDisplay: '−0.55' },
      { label: 'k = 1', origDisplay: '1/3 − 3/1', valueDisplay: '−8 / 3', decimalDisplay: '−2.667' },
      { label: 'k = 4', origDisplay: '1/9 − 3/10', valueDisplay: '−17 / 90', decimalDisplay: '−0.189' },
    ],
  },
];

export const FractionWorkshopLab: React.FC = () => {
  const [opId, setOpId] = useState<string>(OPERATIONS[0].id);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [checkIdx, setCheckIdx] = useState<number>(0);

  const currentOp = OPERATIONS.find((op) => op.id === opId) ?? OPERATIONS[0];
  const currentStage = currentOp.stages[stepIdx] ?? currentOp.stages[0];
  const prevStage = stepIdx > 0 ? currentOp.stages[stepIdx - 1] : null;
  const activeCheck = currentOp.numericChecks[checkIdx] ?? currentOp.numericChecks[0];
  const lastIdx = currentOp.stages.length - 1;

  const handleSelectOp = (nextId: string) => {
    setOpId(nextId);
    setStepIdx(0);
    setCheckIdx(0);
  };

  const controls = (
    <div className="ch4-lab-stack">
      <div className="apple-control-group">
        <div className="apple-control-label">
          <span>Choose Operation</span>
          <span className="apple-control-value">{currentOp.sourceRef}</span>
        </div>
        <div className="ch4-lab-preset-list" role="tablist" aria-label="Fraction operations">
          {OPERATIONS.map((op) => (
            <button
              key={op.id}
              type="button"
              role="tab"
              aria-selected={op.id === opId}
              className={`ch4-lab-preset-btn ${op.id === opId ? 'is-active' : ''}`}
              onClick={() => handleSelectOp(op.id)}
            >
              <div className="ch4-lab-preset-top">
                <span className="ch4-lab-preset-name">{op.tabLabel}</span>
                <span className="ch4-lab-preset-tag">{op.tag}</span>
              </div>
              <div className="ch4-lab-preset-expr">
                <MathFormula math={op.originalLatex} />
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="apple-control-group">
        <div className="apple-control-label">
          <span>Step Progress</span>
          <span className="apple-control-value tabular-nums">
            Stage {stepIdx + 1} / {currentOp.stages.length}
          </span>
        </div>
        <div className="ch4-step-rail">
          {currentOp.stages.map((st, idx) => (
            <button
              key={st.shortLabel}
              type="button"
              className={`ch4-step-pill ${
                idx === stepIdx ? 'is-active' : idx < stepIdx ? 'is-done' : ''
              }`}
              onClick={() => setStepIdx(idx)}
            >
              <span>{idx + 1}.</span>
              <span>{st.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="apple-control-group">
        <div className="apple-control-label">
          <span>Numerical Invariance Test</span>
          <span className="apple-control-value">Plug in values</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {currentOp.numericChecks.map((nc, idx) => (
            <button
              key={nc.label}
              type="button"
              className={`apple-chip ${idx === checkIdx ? 'is-active' : ''}`}
              onClick={() => setCheckIdx(idx)}
            >
              {nc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const visual = (
    <div className="ch4-stage-canvas">
      {prevStage && (
        <div className="ch4-stage-prev">
          <span className="ch4-stage-prev-label">Previous Stage ({prevStage.shortLabel})</span>
          <MathFormula math={prevStage.latex} />
        </div>
      )}

      <div className="ch4-stage-arrow-row">
        {prevStage && <ArrowDown size={15} color="#7dd3fc" />}
        <span
          className={`ch4-move-badge ${currentStage.isFinal ? 'ch4-move-badge--final' : ''}`}
        >
          {currentStage.isFinal ? <CheckCircle2 size={14} /> : <Sparkles size={14} />}
          <span>{currentStage.moveBadge}</span>
        </span>
      </div>

      <div className="ch4-stage-hero">
        <span className="ch4-stage-caption">
          Stage {stepIdx + 1} of {currentOp.stages.length} · {currentStage.shortLabel}
        </span>
        <div className="ch4-stage-math">
          <MathFormula math={currentStage.latex} display />
        </div>
      </div>

      <div className="ch4-legal-box">
        <span className="ch4-legal-label">Why This Move Is Legal</span>
        <p className="ch4-legal-text">
          <RichMathText text={currentStage.whyLegal} />
        </p>
      </div>

      <div className="ch4-nav-row">
        <div className="ch4-nav-btns">
          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--secondary"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft size={16} />
            <span>Previous</span>
          </button>

          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--primary"
            disabled={stepIdx === lastIdx}
            onClick={() => setStepIdx((i) => Math.min(lastIdx, i + 1))}
          >
            <span>{stepIdx === lastIdx ? 'Completed' : 'Next Step'}</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <button
          type="button"
          className="apple-pill-btn apple-pill-btn--secondary"
          disabled={stepIdx === 0}
          onClick={() => setStepIdx(0)}
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Test Point</div>
        <div className="apple-readout-val">{activeCheck.label}</div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Original Value</div>
        <div className="apple-readout-val">{activeCheck.origDisplay}</div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Stage {stepIdx + 1} Value</div>
        <div className="apple-readout-val" style={{ color: '#86efac' }}>
          {activeCheck.valueDisplay}{' '}
          <span style={{ fontSize: '0.85rem', opacity: 0.78 }}>
            ({activeCheck.decimalDisplay})
          </span>
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Domain Condition</div>
        <div className="apple-readout-val" style={{ fontSize: '1rem' }}>
          <MathFormula math={currentOp.restrictionLatex} />
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 1 · §4.1A & §4.1B"
      title="Algebraic Fraction Workshop"
      subtitle="Step through factorizing, sign-flips, reciprocals, and L.C.M. subtraction — watch why every transformation preserves exact numerical value."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
