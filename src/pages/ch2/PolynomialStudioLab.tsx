import React, { useMemo, useState } from 'react';
import { InteractiveLabShell, MathFormula } from '../../components';
import './ch2.css';

type StudioTab = 'inspector' | 'area';
type PolyOrder = 'desc' | 'asc';
type AreaDirection = 'expand' | 'factorize';

interface PolyTerm {
  power: number;
  coeff: number;
}

interface PolyPreset {
  label: string;
  source: string;
  coeffs: [number, number, number, number]; // [c3, c2, c1, c0]
}

const POLY_PRESETS: PolyPreset[] = [
  { label: '5x² − 7x + 1', source: 'WS 2B-2', coeffs: [0, 5, -7, 1] },
  { label: '−x³ + 2x² + x + 1', source: 'WS 2B Ex 2', coeffs: [-1, 2, 1, 1] },
  { label: '2x² − 5x + 6', source: 'WS 2B Q10', coeffs: [0, 2, -5, 6] },
  { label: '3x³ − 4x', source: 'Missing Terms', coeffs: [3, 0, -4, 0] },
];

interface AreaPreset {
  label: string;
  source: string;
  a: number;
  b: number;
  c: number;
  d: number;
}

const AREA_PRESETS: AreaPreset[] = [
  { label: '(x − 9)(x + 3)', source: 'WS 2D Ex 2', a: 1, b: -9, c: 1, d: 3 },
  { label: '(2x + 3)(3x − 4)', source: 'WS 2D Q14', a: 2, b: 3, c: 3, d: -4 },
  { label: '(3x + 2)(2x + 5)', source: 'WS 2D Q7', a: 3, b: 2, c: 2, d: 5 },
  { label: '(4x − 5)(3x − 2)', source: 'WS 2D Practice', a: 4, b: -5, c: 3, d: -2 },
];

function formatTermLatex(coeff: number, power: number, isFirst: boolean): string {
  const absC = Math.abs(coeff);
  const sign = coeff < 0 ? (isFirst ? '-' : '- ') : isFirst ? '' : '+ ';
  if (power === 0) {
    return `${sign}${absC}`;
  }
  const varPart = power === 1 ? 'x' : `x^{${power}}`;
  const coeffPart = absC === 1 ? '' : `${absC}`;
  return `${sign}${coeffPart}${varPart}`;
}

function formatStandaloneTermLatex(coeff: number, power: number): string {
  return formatTermLatex(coeff, power, true);
}

function formatLinearFactor(a: number, b: number): string {
  const ax = a === 1 ? 'x' : `${a}x`;
  if (b === 0) return ax;
  return b > 0 ? `${ax} + ${b}` : `${ax} - ${Math.abs(b)}`;
}

function formatSignedConst(val: number): string {
  return val >= 0 ? `+${val}` : `-${Math.abs(val)}`;
}

function formatQuadraticLatex(A: number, B: number, C: number): string {
  const parts: string[] = [];
  if (A !== 0) parts.push(formatTermLatex(A, 2, parts.length === 0));
  if (B !== 0) parts.push(formatTermLatex(B, 1, parts.length === 0));
  if (C !== 0) parts.push(formatTermLatex(C, 0, parts.length === 0));
  return parts.length > 0 ? parts.join(' ') : '0';
}

export const PolynomialStudioLab: React.FC = () => {
  const [tab, setTab] = useState<StudioTab>('inspector');

  // Tab A state: Polynomial Inspector
  const [coeffs, setCoeffs] = useState<[number, number, number, number]>([0, 5, -7, 1]);
  const [order, setOrder] = useState<PolyOrder>('desc');
  const [selectedPower, setSelectedPower] = useState<number>(2);
  const [evalX, setEvalX] = useState<number>(-2);

  // Tab B state: Area Model (ax + b)(cx + d)
  const [a, setA] = useState<number>(2);
  const [b, setB] = useState<number>(3);
  const [c, setC] = useState<number>(3);
  const [d, setD] = useState<number>(-4);
  const [areaDir, setAreaDir] = useState<AreaDirection>('expand');

  // Derived data for Tab A
  const inspectorData = useMemo(() => {
    const rawTerms: PolyTerm[] = [
      { power: 3, coeff: coeffs[0] },
      { power: 2, coeff: coeffs[1] },
      { power: 1, coeff: coeffs[2] },
      { power: 0, coeff: coeffs[3] },
    ].filter((t) => t.coeff !== 0);

    const orderedTerms =
      order === 'desc'
        ? [...rawTerms].sort((p, q) => q.power - p.power)
        : [...rawTerms].sort((p, q) => p.power - q.power);

    const polyLatex =
      orderedTerms.length === 0
        ? '0'
        : orderedTerms.map((t, idx) => formatTermLatex(t.coeff, t.power, idx === 0)).join(' ');

    const degree = rawTerms.length === 0 ? 0 : Math.max(...rawTerms.map((t) => t.power));
    const constantTerm = coeffs[3];
    const activeTerm =
      orderedTerms.find((t) => t.power === selectedPower) ?? orderedTerms[0] ?? null;

    // Evaluate P(x)
    const termValues = orderedTerms.map((t) => ({
      power: t.power,
      coeff: t.coeff,
      value: t.coeff * Math.pow(evalX, t.power),
    }));
    const totalVal = termValues.reduce((sum, item) => sum + item.value, 0);

    const subParts = orderedTerms.map((t, idx) => {
      const absC = Math.abs(t.coeff);
      const sign = t.coeff < 0 ? (idx === 0 ? '-' : '- ') : idx === 0 ? '' : '+ ';
      if (t.power === 0) return `${sign}${absC}`;
      const powPart = t.power === 1 ? `(${evalX})` : `(${evalX})^{${t.power}}`;
      const coeffPart = absC === 1 ? '' : `${absC}`;
      return `${sign}${coeffPart}${powPart}`;
    });
    const subLatex = subParts.length > 0 ? subParts.join(' ') : '0';

    const numBreakdown = termValues
      .map((item, idx) => {
        if (idx === 0) return `${item.value}`;
        return item.value < 0 ? `- ${Math.abs(item.value)}` : `+ ${item.value}`;
      })
      .join(' ');

    return {
      orderedTerms,
      polyLatex,
      degree,
      constantTerm,
      activeTerm,
      totalVal,
      subLatex,
      numBreakdown: numBreakdown || '0',
    };
  }, [coeffs, order, selectedPower, evalX]);

  // Derived data for Tab B
  const areaData = useMemo(() => {
    const ac = a * c;
    const ad = a * d;
    const bc = b * c;
    const bd = b * d;
    const mid = ad + bc;

    const f1 = formatLinearFactor(a, b);
    const f2 = formatLinearFactor(c, d);
    const factoredLatex = `(${f1})(${f2})`;

    const fourTermsParts: string[] = [formatTermLatex(ac, 2, true)];
    if (ad !== 0) fourTermsParts.push(formatTermLatex(ad, 1, false));
    if (bc !== 0) fourTermsParts.push(formatTermLatex(bc, 1, false));
    if (bd !== 0) fourTermsParts.push(formatTermLatex(bd, 0, false));
    const fourTermsLatex = fourTermsParts.join(' ');

    const finalLatex = formatQuadraticLatex(ac, mid, bd);

    const row1Factor = a === 1 ? 'x' : `${a}x`;
    const row2Factor = b === 0 ? '+ 0' : b > 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    const groupedLatex =
      b === 0
        ? `${row1Factor}(${f2})`
        : `${row1Factor}(${f2}) ${row2Factor}(${f2})`;

    return {
      ac,
      ad,
      bc,
      bd,
      mid,
      f1,
      f2,
      factoredLatex,
      fourTermsLatex,
      finalLatex,
      groupedLatex,
    };
  }, [a, b, c, d]);

  const updateCoeff = (index: 0 | 1 | 2 | 3, value: number) => {
    setCoeffs((prev) => {
      const next: [number, number, number, number] = [...prev];
      next[index] = value;
      return next;
    });
  };

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">
          <span>Studio Mode</span>
        </span>
        <div className="apple-segmented" role="tablist" aria-label="Polynomial Studio mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'inspector'}
            className={`apple-segmented-btn ${tab === 'inspector' ? 'is-active' : ''}`}
            onClick={() => setTab('inspector')}
          >
            Polynomial Inspector
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'area'}
            className={`apple-segmented-btn ${tab === 'area' ? 'is-active' : ''}`}
            onClick={() => setTab('area')}
          >
            Expand ↔ Factorize
          </button>
        </div>
      </div>

      {tab === 'inspector' ? (
        <>
          <div className="apple-control-group">
            <span className="apple-control-label">
              <span>Worksheet Presets</span>
            </span>
            <div className="ch2-chip-row">
              {POLY_PRESETS.map((preset) => {
                const isMatch = preset.coeffs.every((v, i) => v === coeffs[i]);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`apple-chip ${isMatch ? 'is-active' : ''}`}
                    onClick={() => {
                      setCoeffs(preset.coeffs);
                      const firstNonZero = [3, 2, 1, 0].find((pw, i) => preset.coeffs[i] !== 0);
                      if (firstNonZero !== undefined) setSelectedPower(firstNonZero);
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="apple-control-group">
            <span className="apple-control-label">
              <span>Arrangement of Terms</span>
            </span>
            <div className="apple-segmented" role="tablist" aria-label="Term arrangement">
              <button
                type="button"
                role="tab"
                aria-selected={order === 'desc'}
                className={`apple-segmented-btn ${order === 'desc' ? 'is-active' : ''}`}
                onClick={() => setOrder('desc')}
              >
                Descending (x³ → 1)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={order === 'asc'}
                className={`apple-segmented-btn ${order === 'asc' ? 'is-active' : ''}`}
                onClick={() => setOrder('asc')}
              >
                Ascending (1 → x³)
              </button>
            </div>
          </div>

          {(
            [
              { idx: 0, label: 'x³ coefficient', id: 'ch2-c3' },
              { idx: 1, label: 'x² coefficient', id: 'ch2-c2' },
              { idx: 2, label: 'x coefficient', id: 'ch2-c1' },
              { idx: 3, label: 'Constant term', id: 'ch2-c0' },
            ] as const
          ).map(({ idx, label, id }) => (
            <div key={id} className="apple-control-group">
              <label className="apple-control-label" htmlFor={id}>
                <span>{label}</span>
                <span className="apple-control-value">{coeffs[idx]}</span>
              </label>
              <input
                id={id}
                type="range"
                className="apple-slider"
                min={-6}
                max={6}
                step={1}
                value={coeffs[idx]}
                onChange={(e) => updateCoeff(idx, Number(e.target.value))}
              />
            </div>
          ))}

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-eval-x">
              <span>Evaluate at x =</span>
              <span className="apple-control-value" style={{ color: '#30d158' }}>
                {evalX}
              </span>
            </label>
            <input
              id="ch2-eval-x"
              type="range"
              className="apple-slider"
              min={-4}
              max={4}
              step={1}
              value={evalX}
              onChange={(e) => setEvalX(Number(e.target.value))}
            />
          </div>
        </>
      ) : (
        <>
          <div className="apple-control-group">
            <span className="apple-control-label">
              <span>Worksheet Presets</span>
            </span>
            <div className="ch2-chip-row">
              {AREA_PRESETS.map((preset) => {
                const active =
                  a === preset.a && b === preset.b && c === preset.c && d === preset.d;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`apple-chip ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      setA(preset.a);
                      setB(preset.b);
                      setC(preset.c);
                      setD(preset.d);
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="apple-control-group">
            <span className="apple-control-label">
              <span>Algebra Direction</span>
            </span>
            <div className="apple-segmented" role="tablist" aria-label="Expand or factorize">
              <button
                type="button"
                role="tab"
                aria-selected={areaDir === 'expand'}
                className={`apple-segmented-btn ${areaDir === 'expand' ? 'is-active' : ''}`}
                onClick={() => setAreaDir('expand')}
              >
                Expand →
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={areaDir === 'factorize'}
                className={`apple-segmented-btn ${areaDir === 'factorize' ? 'is-active' : ''}`}
                onClick={() => setAreaDir('factorize')}
              >
                ← Factorize
              </button>
            </div>
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-area-a">
              <span>First factor ax + b → a</span>
              <span className="apple-control-value">{a}</span>
            </label>
            <input
              id="ch2-area-a"
              type="range"
              className="apple-slider"
              min={1}
              max={4}
              step={1}
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-area-b">
              <span>First factor ax + b → b</span>
              <span className="apple-control-value">{formatSignedConst(b)}</span>
            </label>
            <input
              id="ch2-area-b"
              type="range"
              className="apple-slider"
              min={-9}
              max={6}
              step={1}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-area-c">
              <span>Second factor cx + d → c</span>
              <span className="apple-control-value">{c}</span>
            </label>
            <input
              id="ch2-area-c"
              type="range"
              className="apple-slider"
              min={1}
              max={4}
              step={1}
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-area-d">
              <span>Second factor cx + d → d</span>
              <span className="apple-control-value">{formatSignedConst(d)}</span>
            </label>
            <input
              id="ch2-area-d"
              type="range"
              className="apple-slider"
              min={-6}
              max={6}
              step={1}
              value={d}
              onChange={(e) => setD(Number(e.target.value))}
            />
          </div>
        </>
      )}
    </>
  );

  const visual =
    tab === 'inspector' ? (
      <div className="ch2-stage">
        <div className="ch2-stage-card">
          <div className="ch2-stage-label">
            <span>
              Polynomial P(x) · {order === 'desc' ? 'Descending Powers' : 'Ascending Powers'}
            </span>
            <strong>Degree {inspectorData.degree}</strong>
          </div>
          <MathFormula math={`P(x) = ${inspectorData.polyLatex}`} display />
        </div>

        <div className="ch2-stage-card">
          <div className="ch2-stage-label">
            <span>Click Any Term Pill to Inspect</span>
            <strong>{inspectorData.orderedTerms.length} non-zero term{inspectorData.orderedTerms.length === 1 ? '' : 's'}</strong>
          </div>

          {inspectorData.orderedTerms.length === 0 ? (
            <p className="ch2-step-caption">
              All coefficients are 0 (the zero polynomial). Move any slider above to create terms.
            </p>
          ) : (
            <>
              <div className="ch2-term-pills">
                {inspectorData.orderedTerms.map((term) => {
                  const isSelected = inspectorData.activeTerm?.power === term.power;
                  const isLead = term.power === inspectorData.degree && term.power > 0;
                  const isConst = term.power === 0;
                  return (
                    <button
                      key={term.power}
                      type="button"
                      className={`ch2-term-pill ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedPower(term.power)}
                    >
                      <MathFormula math={formatStandaloneTermLatex(term.coeff, term.power)} />
                      <span
                        className={`ch2-term-pill-tag ${
                          isLead
                            ? 'ch2-term-pill-tag--lead'
                            : isConst
                              ? 'ch2-term-pill-tag--const'
                              : ''
                        }`}
                      >
                        {isLead ? 'Highest Degree' : isConst ? 'Constant' : `deg ${term.power}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {inspectorData.activeTerm && (
                <div className="ch2-inspector-detail" style={{ marginTop: 14 }}>
                  <div className="ch2-inspector-stat">
                    <div className="ch2-inspector-stat-label">Selected Term</div>
                    <div className="ch2-inspector-stat-val">
                      <MathFormula
                        math={formatStandaloneTermLatex(
                          inspectorData.activeTerm.coeff,
                          inspectorData.activeTerm.power,
                        )}
                      />
                    </div>
                  </div>
                  <div className="ch2-inspector-stat">
                    <div className="ch2-inspector-stat-label">Coefficient</div>
                    <div className="ch2-inspector-stat-val" style={{ color: '#2997ff' }}>
                      {inspectorData.activeTerm.coeff}
                    </div>
                  </div>
                  <div className="ch2-inspector-stat">
                    <div className="ch2-inspector-stat-label">Variable Part</div>
                    <div className="ch2-inspector-stat-val">
                      {inspectorData.activeTerm.power === 0 ? (
                        'None'
                      ) : (
                        <MathFormula
                          math={
                            inspectorData.activeTerm.power === 1
                              ? 'x'
                              : `x^{${inspectorData.activeTerm.power}}`
                          }
                        />
                      )}
                    </div>
                  </div>
                  <div className="ch2-inspector-stat">
                    <div className="ch2-inspector-stat-label">Term Degree</div>
                    <div className="ch2-inspector-stat-val">
                      {inspectorData.activeTerm.power}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="ch2-eval-box">
          <div className="ch2-stage-label" style={{ marginBottom: 4 }}>
            <span>Live Substitution (§2.2D)</span>
            <strong style={{ color: '#30d158' }}>x = {evalX}</strong>
          </div>
          <MathFormula
            math={`P(${evalX}) = ${inspectorData.subLatex}`}
            display
          />
          <MathFormula
            math={`= ${inspectorData.numBreakdown} = ${inspectorData.totalVal}`}
            display
          />
        </div>
      </div>
    ) : (
      <div className="ch2-area-wrapper">
        <div className="ch2-stage-card">
          <div className="ch2-stage-label">
            <span>2×2 Algebraic Area Model</span>
            <strong>{areaDir === 'expand' ? 'Distribute All 4 Tiles' : 'Reverse Into Factors'}</strong>
          </div>

          <div className="ch2-area-grid" role="grid" aria-label="2 by 2 area multiplication grid">
            <div className="ch2-area-corner">×</div>
            <div className="ch2-area-header">
              <MathFormula math={c === 1 ? 'x' : `${c}x`} />
            </div>
            <div className="ch2-area-header">
              <MathFormula math={formatSignedConst(d)} />
            </div>

            <div className="ch2-area-header">
              <MathFormula math={a === 1 ? 'x' : `${a}x`} />
            </div>
            <div className="ch2-area-tile ch2-area-tile--tl">
              <span className="ch2-area-tile-role">First (x²)</span>
              <span className="ch2-area-tile-val">
                <MathFormula math={formatStandaloneTermLatex(areaData.ac, 2)} />
              </span>
              <span className="ch2-area-tile-calc">
                ({a === 1 ? 'x' : `${a}x`})·({c === 1 ? 'x' : `${c}x`})
              </span>
            </div>
            <div
              className={`ch2-area-tile ch2-area-tile--tr ${
                areaData.ad < 0 ? 'ch2-area-tile--neg' : ''
              }`}
            >
              <span className="ch2-area-tile-role">Outer (x)</span>
              <span className="ch2-area-tile-val">
                <MathFormula
                  math={areaData.ad === 0 ? '0' : formatStandaloneTermLatex(areaData.ad, 1)}
                />
              </span>
              <span className="ch2-area-tile-calc">
                ({a === 1 ? 'x' : `${a}x`})·({d})
              </span>
            </div>

            <div className="ch2-area-header">
              <MathFormula math={formatSignedConst(b)} />
            </div>
            <div
              className={`ch2-area-tile ch2-area-tile--bl ${
                areaData.bc < 0 ? 'ch2-area-tile--neg' : ''
              }`}
            >
              <span className="ch2-area-tile-role">Inner (x)</span>
              <span className="ch2-area-tile-val">
                <MathFormula
                  math={areaData.bc === 0 ? '0' : formatStandaloneTermLatex(areaData.bc, 1)}
                />
              </span>
              <span className="ch2-area-tile-calc">
                ({b})·({c === 1 ? 'x' : `${c}x`})
              </span>
            </div>
            <div
              className={`ch2-area-tile ch2-area-tile--br ${
                areaData.bd < 0 ? 'ch2-area-tile--neg' : ''
              }`}
            >
              <span className="ch2-area-tile-role">Last (Const)</span>
              <span className="ch2-area-tile-val">
                <MathFormula math={`${areaData.bd}`} />
              </span>
              <span className="ch2-area-tile-calc">
                ({b})·({d})
              </span>
            </div>
          </div>
        </div>

        <div className="ch2-stage-card ch2-stage-card--highlight">
          <div className="ch2-stage-label">
            <span>
              {areaDir === 'expand'
                ? 'Expansion Pipeline (Product → Sum)'
                : 'Factorization Pipeline (Sum → Product by Grouping)'}
            </span>
            <strong>{areaDir === 'expand' ? '§2.3C' : '§2.4'}</strong>
          </div>

          {areaDir === 'expand' ? (
            <div className="ch2-flow-steps">
              <div className="ch2-flow-step">
                <span className="ch2-flow-step-tag">1. Factored Product</span>
                <MathFormula math={areaData.factoredLatex} />
              </div>
              <div className="ch2-flow-step">
                <span className="ch2-flow-step-tag">2. Four Area Tiles</span>
                <MathFormula math={areaData.fourTermsLatex} />
              </div>
              <div className="ch2-flow-step">
                <span className="ch2-flow-step-tag">
                  3. Combine Like x-Terms ({areaData.ad} + {areaData.bc} = {areaData.mid})
                </span>
                <MathFormula math={areaData.finalLatex} />
              </div>
            </div>
          ) : (
            <div className="ch2-flow-steps">
              <div className="ch2-flow-step">
                <span className="ch2-flow-step-tag">1. Expanded Sum</span>
                <MathFormula math={areaData.finalLatex} />
              </div>
              <div className="ch2-flow-step">
                <span className="ch2-flow-step-tag">2. Split Middle Term Into 4 Tiles</span>
                <MathFormula math={areaData.fourTermsLatex} />
              </div>
              <div className="ch2-flow-step">
                <span className="ch2-flow-step-tag">3. Group Rows & Extract Common Factor</span>
                <MathFormula math={areaData.groupedLatex} />
              </div>
              <div className="ch2-flow-step">
                <span className="ch2-flow-step-tag">4. Factorized Form</span>
                <MathFormula math={areaData.factoredLatex} />
              </div>
            </div>
          )}
        </div>
      </div>
    );

  const readout =
    tab === 'inspector' ? (
      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">Degree of P(x)</div>
          <div className="apple-readout-val">{inspectorData.degree}</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Non-zero Terms</div>
          <div className="apple-readout-val">{inspectorData.orderedTerms.length}</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Constant Term</div>
          <div className="apple-readout-val">{inspectorData.constantTerm}</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">P({evalX}) Value</div>
          <div className="apple-readout-val" style={{ color: '#30d158' }}>
            {inspectorData.totalVal}
          </div>
        </div>
      </div>
    ) : (
      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">x² Term (a·c)</div>
          <div className="apple-readout-val">{areaData.ac}x²</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">x Term (ad + bc)</div>
          <div className="apple-readout-val">
            {areaData.ad} {areaData.bc < 0 ? `− ${Math.abs(areaData.bc)}` : `+ ${areaData.bc}`} ={' '}
            {areaData.mid}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Constant (b·d)</div>
          <div className="apple-readout-val">{areaData.bd}</div>
        </div>
      </div>
    );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 2 · §2.2 – §2.4"
      title="Polynomial Anatomy Inspector & Area-Model Studio"
      subtitle="Switch between inspecting polynomial terms, order, and live evaluation — or visualizing how expanding (ax + b)(cx + d) into 4 area tiles and factorizing by grouping are exact opposites."
      theme="dark"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
