import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Scale, XCircle } from 'lucide-react';
import { InteractiveLabShell, MathFormula, RichMathText } from '../../components';

interface TestEquation {
  id: string;
  tag: string;
  shortLatex: string;
  lhsLatex: string;
  rhsLatex: string;
  lhs: (x: number) => number;
  rhs: (x: number) => number;
  isIdentity: boolean;
  defaultX: number;
  proofLhs: string;
  proofRhs: string;
  proofConclusion: string;
  counterexample?: string;
}

const TEST_X_VALUES = [-3, -2, -1, 0, 1, 2, 3, 4, 5];

const TEST_EQUATIONS: TestEquation[] = [
  {
    id: 'ws-q1',
    tag: 'WS 3.1A · Q1',
    shortLatex: '2x + 1 = x + 2',
    lhsLatex: '2x + 1',
    rhsLatex: 'x + 2',
    lhs: (x) => 2 * x + 1,
    rhs: (x) => x + 2,
    isIdentity: false,
    defaultX: 1,
    proofLhs: '\\text{L.H.S.} = 2x + 1',
    proofRhs: '\\text{R.H.S.} = x + 2',
    proofConclusion:
      '$\\because \\text{L.H.S.} \\neq \\text{R.H.S.}$, $2x + 1 = x + 2$ is **not an identity** — it is an ordinary equation with only one solution ($x = 1$).',
    counterexample: 'When $x = 2$: $\\text{L.H.S.} = 5 \\neq 4 = \\text{R.H.S.}$',
  },
  {
    id: 'ws-q2',
    tag: 'WS 3.1A · Q2',
    shortLatex: '3x + 6 = 3(x + 2)',
    lhsLatex: '3x + 6',
    rhsLatex: '3(x + 2)',
    lhs: (x) => 3 * x + 6,
    rhs: (x) => 3 * (x + 2),
    isIdentity: true,
    defaultX: 2,
    proofLhs: '\\text{L.H.S.} = 3x + 6',
    proofRhs: '\\text{R.H.S.} = 3(x + 2) = 3x + 6',
    proofConclusion:
      '$\\because \\text{L.H.S.} = \\text{R.H.S.}$, $\\therefore 3x + 6 \\equiv 3(x + 2)$ is an **identity** (true for EVERY value of $x$).',
  },
  {
    id: 'ws-ex2',
    tag: 'WS 3.1A · Ex 2',
    shortLatex: '2(3 - 5x) + 6 = 12 - 5x',
    lhsLatex: '2(3 - 5x) + 6',
    rhsLatex: '12 - 5x',
    lhs: (x) => 2 * (3 - 5 * x) + 6,
    rhs: (x) => 12 - 5 * x,
    isIdentity: false,
    defaultX: 0,
    proofLhs: '\\text{L.H.S.} = 2(3 - 5x) + 6 = 6 - 10x + 6 = 12 - 10x',
    proofRhs: '\\text{R.H.S.} = 12 - 5x',
    proofConclusion:
      '$\\because \\text{L.H.S.} \\neq \\text{R.H.S.}$, $2(3 - 5x) + 6 = 12 - 5x$ is **not an identity**. Even though $x = 0$ gives $12 = 12$, every other value fails!',
    counterexample: 'When $x = 1$: $\\text{L.H.S.} = 2 \\neq 7 = \\text{R.H.S.}$',
  },
  {
    id: 'ws-ex3a',
    tag: 'WS 3.1A · Ex 3(a)',
    shortLatex: '(x - 7)(x + 3) = x(x - 5) + x - 21',
    lhsLatex: '(x - 7)(x + 3)',
    rhsLatex: 'x(x - 5) + x - 21',
    lhs: (x) => (x - 7) * (x + 3),
    rhs: (x) => x * (x - 5) + x - 21,
    isIdentity: true,
    defaultX: 2,
    proofLhs: '\\text{L.H.S.} = x^2 + 3x - 7x - 21 = x^2 - 4x - 21',
    proofRhs: '\\text{R.H.S.} = x^2 - 5x + x - 21 = x^2 - 4x - 21',
    proofConclusion:
      '$\\because \\text{L.H.S.} = \\text{R.H.S.}$, $\\therefore (x - 7)(x + 3) \\equiv x(x - 5) + x - 21$ is an **identity**!',
  },
  {
    id: 'ws-ex3b',
    tag: 'WS 3.1A · Ex 3(b)',
    shortLatex: '(2x + 5)(x - 3) = 2(x^2 - x) - x - 15',
    lhsLatex: '(2x + 5)(x - 3)',
    rhsLatex: '2(x^2 - x) - x - 15',
    lhs: (x) => (2 * x + 5) * (x - 3),
    rhs: (x) => 2 * (x * x - x) - x - 15,
    isIdentity: false,
    defaultX: 0,
    proofLhs: '\\text{L.H.S.} = 2x^2 - 6x + 5x - 15 = 2x^2 - x - 15',
    proofRhs: '\\text{R.H.S.} = 2x^2 - 2x - x - 15 = 2x^2 - 3x - 15',
    proofConclusion:
      '$\\because \\text{L.H.S.} \\neq \\text{R.H.S.}$, it is **not an identity** (only matches at $x = 0$ where both equal $-15$).',
    counterexample: 'When $x = 1$: $\\text{L.H.S.} = -14 \\neq -16 = \\text{R.H.S.}$',
  },
  {
    id: 'classic-trap',
    tag: 'Classic Trap',
    shortLatex: '(x + 3)^2 = x^2 + 9',
    lhsLatex: '(x + 3)^2',
    rhsLatex: 'x^2 + 9',
    lhs: (x) => (x + 3) * (x + 3),
    rhs: (x) => x * x + 9,
    isIdentity: false,
    defaultX: 0,
    proofLhs: '\\text{L.H.S.} = (x + 3)^2 = x^2 + 6x + 9',
    proofRhs: '\\text{R.H.S.} = x^2 + 9',
    proofConclusion:
      '$\\because \\text{L.H.S.} \\neq \\text{R.H.S.}$, $(x + 3)^2 = x^2 + 9$ is **not an identity** — the $+6x$ middle term is missing!',
    counterexample: 'When $x = 2$: $\\text{L.H.S.} = 25 \\neq 13 = \\text{R.H.S.}$',
  },
];

export const IdentityTesterLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(TEST_EQUATIONS[0].id);
  const [xVal, setXVal] = useState<number>(TEST_EQUATIONS[0].defaultX);
  const [showProof, setShowProof] = useState<boolean>(false);

  const eq =
    TEST_EQUATIONS.find((item) => item.id === selectedId) ?? TEST_EQUATIONS[0];

  const handleSelectEquation = (nextEq: TestEquation) => {
    setSelectedId(nextEq.id);
    setXVal(nextEq.defaultX);
    setShowProof(false);
  };

  const currentLhs = eq.lhs(xVal);
  const currentRhs = eq.rhs(xVal);
  const currentMatches = currentLhs === currentRhs;

  const tableRows = TEST_X_VALUES.map((val) => {
    const l = eq.lhs(val);
    const r = eq.rhs(val);
    return { x: val, lhs: l, rhs: r, match: l === r };
  });

  const matchCount = tableRows.filter((row) => row.match).length;
  const allTableMatch = matchCount === tableRows.length;

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">Select a Worksheet Equation</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {TEST_EQUATIONS.map((item) => {
            const active = item.id === eq.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectEquation(item)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 4,
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 13px',
                  borderRadius: 12,
                  border: active
                    ? '1.5px solid var(--chapter-accent-dark)'
                    : '1px solid rgba(255, 255, 255, 0.11)',
                  background: active
                    ? 'rgba(139, 137, 255, 0.16)'
                    : 'rgba(255, 255, 255, 0.04)',
                  color: '#f5f5f7',
                  transition: 'all 160ms ease',
                }}
              >
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: active ? '#b4b2ff' : '#8e8e93',
                  }}
                >
                  {item.tag}
                </span>
                <span style={{ fontSize: '0.88rem', overflowX: 'auto', maxWidth: '100%' }}>
                  <MathFormula math={item.shortLatex} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="apple-control-group">
        <label className="apple-control-label" htmlFor="ch3-tester-x">
          <span>Test Value x</span>
          <span className="apple-control-value">x = {xVal}</span>
        </label>
        <input
          id="ch3-tester-x"
          type="range"
          min={-3}
          max={5}
          step={1}
          value={xVal}
          onChange={(e) => setXVal(Number(e.target.value))}
          className="apple-slider"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.72rem',
            color: '#8e8e93',
          }}
        >
          <span>−3</span>
          <span>0</span>
          <span>+5</span>
        </div>
      </div>

      <button
        type="button"
        className={`apple-pill-btn ${showProof ? 'apple-pill-btn--secondary' : 'apple-pill-btn--primary'}`}
        onClick={() => setShowProof((v) => !v)}
      >
        {showProof ? <EyeOff size={15} /> : <Eye size={15} />}
        <span>
          {showProof
            ? 'Hide Algebraic Proof'
            : 'Reveal Algebraic Proof / Counterexample'}
        </span>
      </button>
    </>
  );

  const visual = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Active Equation Display */}
      <div
        style={{
          padding: '14px 16px',
          borderRadius: 14,
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: '0.72rem',
            fontWeight: 600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: '#a1a1a6',
            marginBottom: 6,
          }}
        >
          Testing Equation ({eq.tag})
        </div>
        <div style={{ fontSize: '1.15rem', overflowX: 'auto' }}>
          <MathFormula math={eq.shortLatex} />
        </div>
      </div>

      {/* Live L.H.S. vs R.H.S. Balance Comparator */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
          gap: 10,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            padding: '14px 10px',
            borderRadius: 14,
            background: 'rgba(139, 137, 255, 0.10)',
            border: '1px solid rgba(139, 137, 255, 0.28)',
            textAlign: 'center',
            minWidth: 0,
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#b4b2ff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            L.H.S. (x = {xVal})
          </div>
          <div style={{ fontSize: '0.82rem', color: '#c7c7cc', margin: '6px 0 4px', overflowX: 'auto' }}>
            <MathFormula math={eq.lhsLatex} />
          </div>
          <div
            className="tabular-nums"
            style={{
              fontSize: '1.55rem',
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '-0.03em',
            }}
          >
            {currentLhs}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: currentMatches
              ? 'rgba(48, 209, 88, 0.18)'
              : 'rgba(255, 69, 58, 0.18)',
            border: currentMatches
              ? '1.5px solid #30d158'
              : '1.5px solid #ff453a',
            color: currentMatches ? '#30d158' : '#ff6961',
            fontWeight: 700,
            fontSize: '1.25rem',
            flexShrink: 0,
          }}
          aria-label={currentMatches ? 'Equal' : 'Not equal'}
        >
          {currentMatches ? '=' : '≠'}
        </div>

        <div
          style={{
            padding: '14px 10px',
            borderRadius: 14,
            background: 'rgba(50, 173, 230, 0.10)',
            border: '1px solid rgba(50, 173, 230, 0.28)',
            textAlign: 'center',
            minWidth: 0,
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#7dd3fc', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            R.H.S. (x = {xVal})
          </div>
          <div style={{ fontSize: '0.82rem', color: '#c7c7cc', margin: '6px 0 4px', overflowX: 'auto' }}>
            <MathFormula math={eq.rhsLatex} />
          </div>
          <div
            className="tabular-nums"
            style={{
              fontSize: '1.55rem',
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '-0.03em',
            }}
          >
            {currentRhs}
          </div>
        </div>
      </div>

      {/* Interactive WS 3.1A Value Table */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
            fontSize: '0.76rem',
            color: '#a1a1a6',
          }}
        >
          <span>Live WS 3.1A Table (click any column to jump x)</span>
          <span className="tabular-nums">
            {matchCount}/{tableRows.length} match
          </span>
        </div>

        <div className="apple-table-wrap">
          <table className="apple-table" style={{ textAlign: 'center' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>x</th>
                {tableRows.map((row) => (
                  <th
                    key={row.x}
                    onClick={() => setXVal(row.x)}
                    style={{
                      cursor: 'pointer',
                      textAlign: 'center',
                      background:
                        row.x === xVal
                          ? 'rgba(139, 137, 255, 0.28)'
                          : undefined,
                      color: row.x === xVal ? '#ffffff' : undefined,
                    }}
                  >
                    {row.x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ textAlign: 'left', fontWeight: 600, color: '#b4b2ff' }}>
                  L.H.S.
                </td>
                {tableRows.map((row) => (
                  <td
                    key={row.x}
                    onClick={() => setXVal(row.x)}
                    style={{
                      cursor: 'pointer',
                      background:
                        row.x === xVal ? 'rgba(139, 137, 255, 0.14)' : undefined,
                      fontWeight: row.x === xVal ? 700 : 400,
                    }}
                  >
                    {row.lhs}
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ textAlign: 'left', fontWeight: 600, color: '#7dd3fc' }}>
                  R.H.S.
                </td>
                {tableRows.map((row) => (
                  <td
                    key={row.x}
                    onClick={() => setXVal(row.x)}
                    style={{
                      cursor: 'pointer',
                      background:
                        row.x === xVal ? 'rgba(139, 137, 255, 0.14)' : undefined,
                      fontWeight: row.x === xVal ? 700 : 400,
                    }}
                  >
                    {row.rhs}
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ textAlign: 'left', fontWeight: 600, color: '#a1a1a6' }}>
                  Check
                </td>
                {tableRows.map((row) => (
                  <td
                    key={row.x}
                    onClick={() => setXVal(row.x)}
                    style={{
                      cursor: 'pointer',
                      background:
                        row.x === xVal ? 'rgba(139, 137, 255, 0.14)' : undefined,
                      color: row.match ? '#30d158' : '#ff6961',
                      fontWeight: 700,
                    }}
                  >
                    {row.match ? '✓' : '✗'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Expandable Formal Algebraic Proof / Counterexample */}
      {showProof && (
        <div
          style={{
            padding: '16px 18px',
            borderRadius: 14,
            background: eq.isIdentity
              ? 'rgba(48, 209, 88, 0.10)'
              : 'rgba(255, 69, 58, 0.10)',
            border: eq.isIdentity
              ? '1px solid rgba(48, 209, 88, 0.34)'
              : '1px solid rgba(255, 69, 58, 0.34)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: eq.isIdentity ? '#30d158' : '#ff6961',
            }}
          >
            {eq.isIdentity ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            <span>
              {eq.isIdentity
                ? 'Formal Algebraic Proof (Identity)'
                : 'Formal Disproof (Not an Identity)'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowX: 'auto' }}>
            <MathFormula math={eq.proofLhs} />
            <MathFormula math={eq.proofRhs} />
          </div>

          {eq.counterexample && (
            <div style={{ fontSize: '0.88rem', color: '#ffd0cc' }}>
              <strong>Quick Counterexample:</strong>{' '}
              <RichMathText text={eq.counterexample} />
            </div>
          )}

          <div style={{ fontSize: '0.9rem', color: '#f5f5f7', lineHeight: 1.5 }}>
            <RichMathText text={eq.proofConclusion} />
          </div>
        </div>
      )}
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Current Test (x = {xVal})</div>
        <div
          className="apple-readout-val"
          style={{ color: currentMatches ? '#30d158' : '#ff6961' }}
        >
          {currentMatches
            ? `${currentLhs} = ${currentRhs} (Match)`
            : `${currentLhs} ≠ ${currentRhs} (Mismatch)`}
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">Table Matches (−3 to 5)</div>
        <div className="apple-readout-val">
          {matchCount} / {tableRows.length} values
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">Diagnostic Takeaway</div>
        <div
          className="apple-readout-val"
          style={{
            fontSize: '0.95rem',
            lineHeight: 1.35,
            color: allTableMatch ? '#30d158' : '#ff9f0a',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Scale size={16} style={{ flexShrink: 0 }} />
          <span>
            {allTableMatch
              ? showProof
                ? '≡ Proved Identity (All x)'
                : '9/9 match — reveal proof to confirm!'
              : '= Equation only (Counterexample found)'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 2 · WS 3.1A Live Tester"
      title="Equation vs. Identity Live Tester"
      subtitle="Scrub x across −3 to 5 to see whether L.H.S. matches R.H.S. for EVERY value (≡ Identity) or only at a single point (= Equation), then inspect the formal algebraic proof."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
