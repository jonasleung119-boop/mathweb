import React, { useMemo, useRef, useState } from 'react';
import { InteractiveLabShell, MathFormula } from '../../components';

type StudioTab = 'ratio' | 'scale';

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function fmtMoney(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  if (Number.isInteger(rounded)) return `$${rounded.toLocaleString()}`;
  return `$${rounded.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtMetric(val: number, maxDecimals = 3): string {
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round(val * factor) / factor;
  if (Number.isInteger(rounded)) return rounded.toLocaleString();
  return rounded.toLocaleString(undefined, { maximumFractionDigits: maxDecimals });
}

interface RatioPreset {
  label: string;
  a1: number;
  b1: number;
  b2: number;
  c2: number;
  total: number;
}

const RATIO_PRESETS: RatioPreset[] = [
  { label: 'Classic (2:3 & 4:5)', a1: 2, b1: 3, b2: 4, c2: 5, total: 700 },
  { label: 'WS Ex 3 (1:6 & 3:4)', a1: 1, b1: 6, b2: 3, c2: 4, total: 600 },
  { label: 'UT Share (5:3 & 2:3)', a1: 5, b1: 3, b2: 2, c2: 3, total: 1000 },
];

interface ScalePreset {
  n: number;
  label: string;
  context: string;
}

const SCALE_PRESETS: ScalePreset[] = [
  { n: 500, label: '1 : 500', context: 'Building Plan' },
  { n: 20_000, label: '1 : 20,000', context: 'HK Trail Map' },
  { n: 200_000, label: '1 : 200,000', context: 'City Map (WS Ex 6)' },
  { n: 900_000, label: '1 : 900,000', context: 'Railway Atlas' },
];

const RULER_MAX_CM = 12;
const RULER_LEFT = 40;
const RULER_WIDTH = 480;

export const RatioScaleStudioLab: React.FC = () => {
  const [tab, setTab] = useState<StudioTab>('ratio');

  // Tab A state: a : b and b : c + Total $T
  const [a1, setA1] = useState<number>(2);
  const [b1, setB1] = useState<number>(3);
  const [b2, setB2] = useState<number>(4);
  const [c2, setC2] = useState<number>(5);
  const [totalAmount, setTotalAmount] = useState<number>(700);

  // Tab B state: Map Scale 1 : n + Map length (cm)
  const [scaleN, setScaleN] = useState<number>(200_000);
  const [mapCm, setMapCm] = useState<number>(2.4);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef<boolean>(false);

  // Ratio math
  const ratioCalc = useMemo(() => {
    const midLcm = lcm(b1, b2);
    const mult1 = midLcm / b1;
    const mult2 = midLcm / b2;
    const rawA = a1 * mult1;
    const rawB = midLcm;
    const rawC = c2 * mult2;
    const commonDiv = gcd(gcd(rawA, rawB), rawC);
    const simpA = rawA / commonDiv;
    const simpB = rawB / commonDiv;
    const simpC = rawC / commonDiv;
    const sumParts = simpA + simpB + simpC;
    const kUnit = totalAmount / sumParts;

    return {
      midLcm,
      mult1,
      mult2,
      rawA,
      rawB,
      rawC,
      commonDiv,
      simpA,
      simpB,
      simpC,
      sumParts,
      kUnit,
      shareA: kUnit * simpA,
      shareB: kUnit * simpB,
      shareC: kUnit * simpC,
      pctA: (simpA / sumParts) * 100,
      pctB: (simpB / sumParts) * 100,
      pctC: (simpC / sumParts) * 100,
    };
  }, [a1, b1, b2, c2, totalAmount]);

  // Scale math
  const scaleCalc = useMemo(() => {
    const actualCm = mapCm * scaleN;
    const actualM = actualCm / 100;
    const actualKm = actualM / 1000;
    return { actualCm, actualM, actualKm };
  }, [mapCm, scaleN]);

  const updateMapCmFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const svgX = ((clientX - rect.left) / rect.width) * 560;
    const rawCm = ((svgX - RULER_LEFT) / RULER_WIDTH) * RULER_MAX_CM;
    const clamped = Math.min(RULER_MAX_CM, Math.max(0.5, Math.round(rawCm * 10) / 10));
    setMapCm(clamped);
  };

  const handleRulerPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateMapCmFromClientX(e.clientX);
  };

  const handleRulerPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    updateMapCmFromClientX(e.clientX);
  };

  const handleRulerPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const activeScaleMeta = SCALE_PRESETS.find((p) => p.n === scaleN) ?? SCALE_PRESETS[2];
  const rulerEndX = RULER_LEFT + (mapCm / RULER_MAX_CM) * RULER_WIDTH;

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">Studio Tool</span>
        <div className="apple-segmented" role="tablist" aria-label="Ratio and Scale studio tabs">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ratio'}
            className={`apple-segmented-btn ${tab === 'ratio' ? 'is-active' : ''}`}
            onClick={() => setTab('ratio')}
          >
            3-Term Bridge
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'scale'}
            className={`apple-segmented-btn ${tab === 'scale' ? 'is-active' : ''}`}
            onClick={() => setTab('scale')}
          >
            Map Scale Ruler
          </button>
        </div>
      </div>

      <div className="ch8-control-divider" />

      {tab === 'ratio' ? (
        <>
          <div className="apple-control-group">
            <span className="apple-control-label">Worksheet Presets</span>
            <div className="ch8-chip-row">
              {RATIO_PRESETS.map((p) => {
                const isActive =
                  p.a1 === a1 && p.b1 === b1 && p.b2 === b2 && p.c2 === c2;
                return (
                  <button
                    key={p.label}
                    type="button"
                    className={`apple-chip ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setA1(p.a1);
                      setB1(p.b1);
                      setB2(p.b2);
                      setC2(p.c2);
                      setTotalAmount(p.total);
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-a1">
              <span>First Ratio · a</span>
              <span className="apple-control-value">{a1}</span>
            </label>
            <input
              id="ch8-a1"
              type="range"
              className="apple-slider"
              min={1}
              max={9}
              step={1}
              value={a1}
              onChange={(e) => setA1(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-b1">
              <span>First Ratio · shared b₁</span>
              <span className="apple-control-value" style={{ color: '#34d378' }}>
                {b1}
              </span>
            </label>
            <input
              id="ch8-b1"
              type="range"
              className="apple-slider"
              min={1}
              max={9}
              step={1}
              value={b1}
              onChange={(e) => setB1(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-b2">
              <span>Second Ratio · shared b₂</span>
              <span className="apple-control-value" style={{ color: '#34d378' }}>
                {b2}
              </span>
            </label>
            <input
              id="ch8-b2"
              type="range"
              className="apple-slider"
              min={1}
              max={9}
              step={1}
              value={b2}
              onChange={(e) => setB2(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-c2">
              <span>Second Ratio · c</span>
              <span className="apple-control-value">{c2}</span>
            </label>
            <input
              id="ch8-c2"
              type="range"
              className="apple-slider"
              min={1}
              max={9}
              step={1}
              value={c2}
              onChange={(e) => setC2(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-total">
              <span>Total Amount T</span>
              <span className="apple-control-value">${totalAmount.toLocaleString()}</span>
            </label>
            <input
              id="ch8-total"
              type="range"
              className="apple-slider"
              min={100}
              max={2400}
              step={20}
              value={totalAmount}
              onChange={(e) => setTotalAmount(Number(e.target.value))}
            />
          </div>
        </>
      ) : (
        <>
          <div className="apple-control-group">
            <span className="apple-control-label">Map Scale (1 : n)</span>
            <div className="ch8-chip-row">
              {SCALE_PRESETS.map((preset) => (
                <button
                  key={preset.n}
                  type="button"
                  className={`apple-chip ${scaleN === preset.n ? 'is-active' : ''}`}
                  onClick={() => setScaleN(preset.n)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-map-cm">
              <span>Measured Map Length</span>
              <span className="apple-control-value">{mapCm.toFixed(1)} cm</span>
            </label>
            <input
              id="ch8-map-cm"
              type="range"
              className="apple-slider"
              min={0.5}
              max={12}
              step={0.1}
              value={mapCm}
              onChange={(e) => setMapCm(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <span className="apple-control-label">Quick Map Lengths</span>
            <div className="ch8-chip-row">
              {[2.0, 2.4, 5.0, 8.5].map((cm) => (
                <button
                  key={cm}
                  type="button"
                  className={`apple-chip ${Math.abs(mapCm - cm) < 0.01 ? 'is-active' : ''}`}
                  onClick={() => setMapCm(cm)}
                >
                  {cm.toFixed(1)} cm
                </button>
              ))}
            </div>
          </div>

          <div className="apple-callout" style={{ fontSize: '0.82rem', padding: '12px 14px' }}>
            <strong>{activeScaleMeta.context}:</strong> Every <strong>1 cm</strong> on this drawing
            equals <strong>{scaleN.toLocaleString()} cm</strong> (
            {scaleN >= 100_000
              ? `${fmtMetric(scaleN / 100_000, 2)} km`
              : `${fmtMetric(scaleN / 100, 1)} m`}
            ) in real life.
          </div>
        </>
      )}
    </>
  );

  const visual =
    tab === 'ratio' ? (
      <div className="ch8-visual-stack">
        {/* Step 1: L.C.M. Bridge Matrix */}
        <div className="ch8-bridge-card">
          <div className="ch8-bridge-header">
            <span className="ch8-bridge-title">Step 1 · Bridge Shared Term b via L.C.M.</span>
            <span className="ch8-invariant-badge">
              L.C.M.({b1}, {b2}) = {ratioCalc.midLcm}
            </span>
          </div>

          <div className="ch8-bridge-grid">
            <div />
            <div className="ch8-bridge-colhead" style={{ color: '#34d378' }}>
              a
            </div>
            <div className="ch8-bridge-colhead" style={{ color: '#38bdf8' }}>
              b (shared)
            </div>
            <div className="ch8-bridge-colhead" style={{ color: '#fbbf24' }}>
              c
            </div>
            <div className="ch8-bridge-colhead" style={{ color: '#a1a1a6' }}>
              Scale
            </div>

            {/* Row 1 */}
            <div className="ch8-bridge-rowlabel">a : b</div>
            <div className="ch8-bridge-cell">{a1}</div>
            <div className="ch8-bridge-cell ch8-bridge-cell--shared">{b1}</div>
            <div className="ch8-bridge-cell ch8-bridge-cell--empty">—</div>
            <div>
              <span className="ch8-bridge-factor">× {ratioCalc.mult1}</span>
            </div>

            {/* Row 2 */}
            <div className="ch8-bridge-rowlabel">b : c</div>
            <div className="ch8-bridge-cell ch8-bridge-cell--empty">—</div>
            <div className="ch8-bridge-cell ch8-bridge-cell--shared">{b2}</div>
            <div className="ch8-bridge-cell">{c2}</div>
            <div>
              <span className="ch8-bridge-factor">× {ratioCalc.mult2}</span>
            </div>

            {/* Fused Row */}
            <div className="ch8-bridge-rowlabel" style={{ color: '#ffffff' }}>
              a : b : c
            </div>
            <div
              className="ch8-bridge-cell ch8-bridge-cell--result"
              style={{ borderColor: 'rgba(52, 211, 120, 0.5)', color: '#6ee7a8' }}
            >
              {ratioCalc.simpA}
            </div>
            <div
              className="ch8-bridge-cell ch8-bridge-cell--result"
              style={{ borderColor: 'rgba(56, 189, 248, 0.5)', color: '#7dd3fc' }}
            >
              {ratioCalc.simpB}
            </div>
            <div
              className="ch8-bridge-cell ch8-bridge-cell--result"
              style={{ borderColor: 'rgba(251, 191, 36, 0.5)', color: '#fde68a' }}
            >
              {ratioCalc.simpC}
            </div>
            <div>
              <span
                className="ch8-bridge-factor"
                style={{
                  background:
                    ratioCalc.commonDiv > 1
                      ? 'rgba(56, 189, 248, 0.16)'
                      : 'rgba(255, 255, 255, 0.08)',
                  color: ratioCalc.commonDiv > 1 ? '#7dd3fc' : '#d1d1d6',
                }}
              >
                {ratioCalc.commonDiv > 1 ? `÷ ${ratioCalc.commonDiv}` : 'Simplest'}
              </span>
            </div>
          </div>

          {ratioCalc.commonDiv > 1 && (
            <div style={{ fontSize: '0.8rem', color: '#a1a1a6' }}>
              Bridged ratio {ratioCalc.rawA} : {ratioCalc.rawB} : {ratioCalc.rawC} divides by
              H.C.F. {ratioCalc.commonDiv} →{' '}
              <strong style={{ color: '#ffffff' }}>
                {ratioCalc.simpA} : {ratioCalc.simpB} : {ratioCalc.simpC}
              </strong>
            </div>
          )}
        </div>

        {/* Step 2: Proportional Share Splitter */}
        <div className="ch8-bridge-card">
          <div className="ch8-bridge-header">
            <span className="ch8-bridge-title">
              Step 2 · Split ${totalAmount.toLocaleString()} Using the k-Method
            </span>
            <span style={{ fontSize: '0.82rem', color: '#d1d1d6' }}>
              <MathFormula
                math={`${ratioCalc.simpA}k + ${ratioCalc.simpB}k + ${ratioCalc.simpC}k = ${totalAmount} \\implies k = ${fmtMoney(ratioCalc.kUnit).replace('$', '\\$')}`}
              />
            </span>
          </div>

          {/* Apple-style Proportional Bar */}
          <div className="ch8-share-bar" aria-label="Proportional share bar">
            <div
              className="ch8-share-seg"
              style={{ width: `${ratioCalc.pctA}%`, background: '#34d378' }}
            >
              {ratioCalc.pctA >= 12 ? `a (${Math.round(ratioCalc.pctA)}%)` : ''}
            </div>
            <div
              className="ch8-share-seg"
              style={{ width: `${ratioCalc.pctB}%`, background: '#38bdf8' }}
            >
              {ratioCalc.pctB >= 12 ? `b (${Math.round(ratioCalc.pctB)}%)` : ''}
            </div>
            <div
              className="ch8-share-seg"
              style={{ width: `${ratioCalc.pctC}%`, background: '#fbbf24' }}
            >
              {ratioCalc.pctC >= 12 ? `c (${Math.round(ratioCalc.pctC)}%)` : ''}
            </div>
          </div>

          {/* 3 Share Cards */}
          <div className="ch8-share-cards">
            <div className="ch8-share-card">
              <div className="ch8-share-card-top">
                <span>
                  <span className="ch8-color-dot" style={{ background: '#34d378' }} />
                  Share a
                </span>
                <span>
                  {ratioCalc.simpA}/{ratioCalc.sumParts}
                </span>
              </div>
              <div className="ch8-share-amount">{fmtMoney(ratioCalc.shareA)}</div>
              <div className="ch8-share-sub">
                {ratioCalc.simpA} × {fmtMoney(ratioCalc.kUnit)}
              </div>
            </div>

            <div className="ch8-share-card">
              <div className="ch8-share-card-top">
                <span>
                  <span className="ch8-color-dot" style={{ background: '#38bdf8' }} />
                  Share b
                </span>
                <span>
                  {ratioCalc.simpB}/{ratioCalc.sumParts}
                </span>
              </div>
              <div className="ch8-share-amount">{fmtMoney(ratioCalc.shareB)}</div>
              <div className="ch8-share-sub">
                {ratioCalc.simpB} × {fmtMoney(ratioCalc.kUnit)}
              </div>
            </div>

            <div className="ch8-share-card">
              <div className="ch8-share-card-top">
                <span>
                  <span className="ch8-color-dot" style={{ background: '#fbbf24' }} />
                  Share c
                </span>
                <span>
                  {ratioCalc.simpC}/{ratioCalc.sumParts}
                </span>
              </div>
              <div className="ch8-share-amount">{fmtMoney(ratioCalc.shareC)}</div>
              <div className="ch8-share-sub">
                {ratioCalc.simpC} × {fmtMoney(ratioCalc.kUnit)}
              </div>
            </div>
          </div>
        </div>
      </div>
    ) : (
      <div className="ch8-visual-stack">
        {/* Interactive Map + Draggable Precision Ruler */}
        <div className="ch8-svg-frame">
          <svg
            ref={svgRef}
            viewBox="0 0 560 226"
            width="100%"
            className="ch8-ruler-interactive"
            onPointerDown={handleRulerPointerDown}
            onPointerMove={handleRulerPointerMove}
            onPointerUp={handleRulerPointerUp}
            onPointerCancel={handleRulerPointerUp}
            role="img"
            aria-label={`Interactive map scale ruler showing ${mapCm.toFixed(1)} cm at scale 1 to ${scaleN.toLocaleString()}`}
          >
            {/* Map Canvas Background */}
            <rect
              x={16}
              y={10}
              width={528}
              height={118}
              rx={12}
              fill="#111514"
              stroke="rgba(255,255,255,0.1)"
            />

            {/* Subtle Topographic Grid & Contours */}
            {[96, 176, 256, 336, 416, 496].map((gx) => (
              <line
                key={`mgx-${gx}`}
                x1={gx}
                y1={10}
                x2={gx}
                y2={128}
                stroke="rgba(52, 211, 120, 0.06)"
              />
            ))}
            {[40, 70, 100].map((gy) => (
              <line
                key={`mgy-${gy}`}
                x1={16}
                y1={gy}
                x2={544}
                y2={gy}
                stroke="rgba(52, 211, 120, 0.06)"
              />
            ))}
            <ellipse
              cx={145}
              cy={68}
              rx={78}
              ry={34}
              fill="none"
              stroke="rgba(52, 211, 120, 0.11)"
              strokeDasharray="3 3"
            />
            <ellipse
              cx={425}
              cy={62}
              rx={88}
              ry={38}
              fill="none"
              stroke="rgba(52, 211, 120, 0.10)"
              strokeDasharray="3 3"
            />

            {/* Scale Pill in Top-Right of Map */}
            <rect
              x={402}
              y={20}
              width={130}
              height={24}
              rx={12}
              fill="rgba(0,0,0,0.55)"
              stroke="rgba(52, 211, 120, 0.4)"
            />
            <text
              x={467}
              y={36}
              textAnchor="middle"
              fill="#6ee7a8"
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--font-display)"
            >
              Scale {activeScaleMeta.label}
            </text>

            {/* Point A to Point B Route */}
            <line
              x1={RULER_LEFT}
              y1={76}
              x2={rulerEndX}
              y2={76}
              stroke="#34d378"
              strokeWidth={3.2}
              strokeDasharray="7 5"
              strokeLinecap="round"
            />
            <circle cx={RULER_LEFT} cy={76} r={6} fill="#ffffff" stroke="#34d378" strokeWidth={2.5} />
            <text x={RULER_LEFT} y={102} textAnchor="middle" fill="#d1d1d6" fontSize="11" fontWeight="700">
              City A
            </text>

            <circle cx={rulerEndX} cy={76} r={11} fill="rgba(52, 211, 120, 0.22)" />
            <circle cx={rulerEndX} cy={76} r={6} fill="#34d378" stroke="#ffffff" strokeWidth={2} />
            <text
              x={Math.min(520, Math.max(82, rulerEndX))}
              y={102}
              textAnchor="middle"
              fill="#6ee7a8"
              fontSize="11"
              fontWeight="700"
            >
              City B
            </text>

            {/* Midpoint Distance Callout */}
            <g
              transform={`translate(${Math.min(390, Math.max(70, (RULER_LEFT + rulerEndX) / 2 - 66))}, 36)`}
            >
              <rect
                width={132}
                height={26}
                rx={8}
                fill="rgba(20, 24, 22, 0.94)"
                stroke="rgba(52, 211, 120, 0.55)"
              />
              <text
                x={66}
                y={17}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="var(--font-display)"
              >
                {mapCm.toFixed(1)} cm →{' '}
                {scaleCalc.actualKm >= 1
                  ? `${fmtMetric(scaleCalc.actualKm, 2)} km`
                  : `${fmtMetric(scaleCalc.actualM, 1)} m`}
              </text>
            </g>

            {/* Drop connector from City B to ruler */}
            <line
              x1={rulerEndX}
              y1={84}
              x2={rulerEndX}
              y2={150}
              stroke="rgba(52, 211, 120, 0.5)"
              strokeDasharray="3 3"
            />

            {/* Precision Ruler Body */}
            <rect
              x={24}
              y={148}
              width={512}
              height={54}
              rx={10}
              fill="#1c1c20"
              stroke="rgba(255,255,255,0.16)"
            />

            {/* Active Measured Span on Ruler */}
            <rect
              x={RULER_LEFT}
              y={149}
              width={Math.max(2, rulerEndX - RULER_LEFT)}
              height={16}
              rx={3}
              fill="rgba(52, 211, 120, 0.32)"
            />

            {/* Ruler Tick Marks (0 to 12 cm, half-cm ticks) */}
            {Array.from({ length: RULER_MAX_CM * 2 + 1 }, (_, idx) => {
              const cmVal = idx / 2;
              const tx = RULER_LEFT + (cmVal / RULER_MAX_CM) * RULER_WIDTH;
              const isMajor = idx % 2 === 0;
              return (
                <g key={`tick-${idx}`}>
                  <line
                    x1={tx}
                    y1={148}
                    x2={tx}
                    y2={isMajor ? 168 : 160}
                    stroke={cmVal <= mapCm + 0.01 ? '#34d378' : 'rgba(255,255,255,0.35)'}
                    strokeWidth={isMajor ? 1.6 : 1}
                  />
                  {isMajor && (
                    <text
                      x={tx}
                      y={186}
                      textAnchor="middle"
                      fill={cmVal <= mapCm + 0.01 ? '#ffffff' : '#8e8e93'}
                      fontSize="11"
                      fontWeight={cmVal === Math.round(mapCm) ? '700' : '500'}
                      fontFamily="var(--font-text)"
                    >
                      {cmVal}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Draggable Thumb on Ruler */}
            <circle
              cx={rulerEndX}
              cy={157}
              r={8}
              fill="#ffffff"
              stroke="#1e824c"
              strokeWidth={2.5}
            />

            <text
              x={280}
              y={218}
              textAnchor="middle"
              fill="#8e8e93"
              fontSize="10.5"
              fontFamily="var(--font-text)"
            >
              Drag directly on the ruler (cm) or use the slider to measure distance
            </text>
          </svg>
        </div>

        {/* Step-by-Step Unit Conversion Ladder: cm -> m -> km */}
        <div className="ch8-ladder">
          <div className="ch8-ladder-step">
            <span className="ch8-ladder-tag">1 · Multiply by n (cm)</span>
            <div className="ch8-ladder-val">{fmtMetric(scaleCalc.actualCm, 1)} cm</div>
            <div className="ch8-ladder-formula">
              {mapCm.toFixed(1)} cm × {scaleN.toLocaleString()}
            </div>
          </div>

          <div className="ch8-ladder-step">
            <span className="ch8-ladder-tag">2 · Divide by 100 (m)</span>
            <div className="ch8-ladder-val">{fmtMetric(scaleCalc.actualM, 2)} m</div>
            <div className="ch8-ladder-formula">
              {fmtMetric(scaleCalc.actualCm, 1)} ÷ 100
            </div>
          </div>

          <div className="ch8-ladder-step ch8-ladder-step--final">
            <span className="ch8-ladder-tag">3 · Divide by 1,000 (km)</span>
            <div className="ch8-ladder-val" style={{ color: '#6ee7a8' }}>
              {fmtMetric(scaleCalc.actualKm, 4)} km
            </div>
            <div className="ch8-ladder-formula">
              Shortcut: cm ÷ 100,000
            </div>
          </div>
        </div>
      </div>
    );

  const readout =
    tab === 'ratio' ? (
      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">Shared Term L.C.M.</div>
          <div className="apple-readout-val" style={{ color: '#34d378' }}>
            {ratioCalc.midLcm}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Combined a : b : c</div>
          <div className="apple-readout-val">
            {ratioCalc.simpA} : {ratioCalc.simpB} : {ratioCalc.simpC}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Total Ratio Parts</div>
          <div className="apple-readout-val">{ratioCalc.sumParts} parts</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Value of 1 Part (k)</div>
          <div className="apple-readout-val">{fmtMoney(ratioCalc.kUnit)}</div>
        </div>
      </div>
    ) : (
      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">Drawing Length</div>
          <div className="apple-readout-val">{mapCm.toFixed(1)} cm</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Map Scale</div>
          <div className="apple-readout-val">{activeScaleMeta.label}</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Actual Metres</div>
          <div className="apple-readout-val">{fmtMetric(scaleCalc.actualM, 2)} m</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Actual Kilometres</div>
          <div className="apple-readout-val" style={{ color: '#34d378' }}>
            {fmtMetric(scaleCalc.actualKm, 4)} km
          </div>
        </div>
      </div>
    );

  return (
    <InteractiveLabShell
      eyebrow="Lab 2 · §8.2C–D & §8.3B"
      title="Ratio Combiner & Map Scale Studio"
      subtitle="Fuse two 2-term ratios through the L.C.M. of their common term and split a total amount, or switch tabs to drag a real metric map ruler from cm to m to km."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
