import React, { useMemo, useState } from 'react';
import { InteractiveLabShell, MathFormula } from '../../components';

type PropMode = 'direct' | 'inverse';

function fmtNum(val: number): string {
  if (Number.isInteger(val)) return String(val);
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

const SVG_W = 560;
const SVG_H = 310;
const PAD_L = 56;
const PAD_R = 26;
const PAD_T = 26;
const PAD_B = 46;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

export const ProportionExplorerLab: React.FC = () => {
  const [mode, setMode] = useState<PropMode>('direct');

  // Direct proportion: y = k * x (Distance y in m vs Time x in s at speed k m/s)
  const [directK, setDirectK] = useState<number>(3);
  const [directX, setDirectX] = useState<number>(4);
  const [showOffsetLine, setShowOffsetLine] = useState<boolean>(false);

  // Inverse proportion: x * y = k (Days y vs Workers x for k worker-days)
  const [inverseK, setInverseK] = useState<number>(60);
  const [inverseX, setInverseX] = useState<number>(4);

  const isDirect = mode === 'direct';
  const k = isDirect ? directK : inverseK;
  const x = isDirect ? directX : inverseX;
  const y = isDirect ? directK * directX : inverseK / inverseX;
  const offsetC = 8;

  const xMax = isDirect ? 10 : 16;
  const yMax = useMemo(() => {
    if (isDirect) {
      const top = directK * 10 + (showOffsetLine ? offsetC : 0);
      return Math.max(20, Math.ceil(top / 10) * 10);
    }
    return Math.max(24, Math.ceil((inverseK / 2) / 5) * 5 + 5);
  }, [isDirect, directK, inverseK, showOffsetLine]);

  const toSvgX = (xv: number) => PAD_L + (xv / xMax) * PLOT_W;
  const toSvgY = (yv: number) => PAD_T + PLOT_H - (yv / yMax) * PLOT_H;

  const ptX = toSvgX(x);
  const ptY = toSvgY(y);
  const originX = toSvgX(0);
  const originY = toSvgY(0);

  // Build hyperbola SVG path for inverse mode
  const hyperbolaPath = useMemo(() => {
    if (isDirect) return '';
    const startX = Math.max(0.25, inverseK / yMax);
    const steps = 110;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const xv = startX + ((xMax - startX) * i) / steps;
      const yv = inverseK / xv;
      if (yv <= yMax + 0.05) {
        const sx = toSvgX(xv).toFixed(1);
        const sy = toSvgY(yv).toFixed(1);
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx},${sy}`);
      }
    }
    return pts.join(' ');
  }, [isDirect, inverseK, yMax, xMax]);

  // Axis ticks
  const xTicks = isDirect ? [0, 2, 4, 6, 8, 10] : [0, 2, 4, 6, 8, 10, 12, 14, 16];
  const yTicks = useMemo(() => {
    const step = yMax <= 30 ? 5 : yMax <= 60 ? 10 : 20;
    const arr: number[] = [];
    for (let v = 0; v <= yMax; v += step) arr.push(v);
    return arr;
  }, [yMax]);

  // Live comparison table rows
  const tableSamples = useMemo(() => {
    const base = isDirect ? [1, 2, 4, 6, 8, 10] : [2, 3, 4, 6, 10, 12];
    const merged = base.includes(x) ? base : [...base, x].sort((a, b) => a - b);
    return merged.map((xv) => ({
      x: xv,
      y: isDirect ? directK * xv : inverseK / xv,
      offsetY: directK * xv + offsetC,
      isCurrent: Math.abs(xv - x) < 1e-6,
    }));
  }, [isDirect, x, directK, inverseK]);

  // Quick halve / double actions
  const canHalve = isDirect ? directX >= 1 : inverseX >= 4 && inverseX % 2 === 0;
  const canDouble = isDirect ? directX * 2 <= 10 : inverseX * 2 <= 16;

  const handleHalve = () => {
    if (!canHalve) return;
    if (isDirect) setDirectX((v) => Math.max(0.5, v / 2));
    else setInverseX((v) => Math.max(2, v / 2));
  };

  const handleDouble = () => {
    if (!canDouble) return;
    if (isDirect) setDirectX((v) => Math.min(10, v * 2));
    else setInverseX((v) => Math.min(16, v * 2));
  };

  // Smart tooltip placement so label never clips SVG bounds
  const labelW = 92;
  const labelH = 26;
  const labelX = ptX + 12 + labelW > SVG_W - 8 ? ptX - labelW - 12 : ptX + 12;
  const labelY = ptY - 34 < PAD_T ? ptY + 12 : ptY - 34;

  // Rectangle dimensions for inverse area visual
  const rectW = Math.max(0, ptX - originX);
  const rectH = Math.max(0, originY - ptY);

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">Proportion Law</span>
        <div className="apple-segmented" role="tablist" aria-label="Proportion mode">
          <button
            type="button"
            role="tab"
            aria-selected={isDirect}
            className={`apple-segmented-btn ${isDirect ? 'is-active' : ''}`}
            onClick={() => setMode('direct')}
          >
            Direct (y = kx)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isDirect}
            className={`apple-segmented-btn ${!isDirect ? 'is-active' : ''}`}
            onClick={() => setMode('inverse')}
          >
            Inverse (xy = k)
          </button>
        </div>
      </div>

      <div className="ch8-control-divider" />

      {isDirect ? (
        <>
          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-direct-k">
              <span>Constant Speed k</span>
              <span className="apple-control-value">{fmtNum(directK)} m/s</span>
            </label>
            <input
              id="ch8-direct-k"
              type="range"
              className="apple-slider"
              min={1}
              max={8}
              step={0.5}
              value={directK}
              onChange={(e) => setDirectK(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-direct-x">
              <span>Time x</span>
              <span className="apple-control-value">{fmtNum(directX)} s</span>
            </label>
            <input
              id="ch8-direct-x"
              type="range"
              className="apple-slider"
              min={0.5}
              max={10}
              step={0.5}
              value={directX}
              onChange={(e) => setDirectX(Number(e.target.value))}
            />
          </div>
        </>
      ) : (
        <>
          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-inverse-k">
              <span>Total Workload k</span>
              <span className="apple-control-value">{inverseK} worker-days</span>
            </label>
            <input
              id="ch8-inverse-k"
              type="range"
              className="apple-slider"
              min={24}
              max={120}
              step={12}
              value={inverseK}
              onChange={(e) => setInverseK(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch8-inverse-x">
              <span>Workers x</span>
              <span className="apple-control-value">{inverseX} workers</span>
            </label>
            <input
              id="ch8-inverse-x"
              type="range"
              className="apple-slider"
              min={2}
              max={16}
              step={1}
              value={inverseX}
              onChange={(e) => setInverseX(Number(e.target.value))}
            />
          </div>
        </>
      )}

      <div className="apple-control-group">
        <span className="apple-control-label">Test the Scaling Law</span>
        <div className="ch8-action-row">
          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--secondary"
            disabled={!canHalve}
            onClick={handleHalve}
          >
            Halve x (÷2)
          </button>
          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--primary"
            disabled={!canDouble}
            onClick={handleDouble}
          >
            Double x (×2)
          </button>
        </div>
      </div>

      {isDirect ? (
        <div className="ch8-toggle-row">
          <span>Compare non-proportional y = kx + {offsetC}</span>
          <button
            type="button"
            role="switch"
            aria-checked={showOffsetLine}
            aria-label="Toggle non-proportional comparison line"
            className={`ch8-toggle-switch ${showOffsetLine ? 'is-on' : ''}`}
            onClick={() => setShowOffsetLine((v) => !v)}
          >
            <span className="ch8-toggle-knob" />
          </button>
        </div>
      ) : (
        <div className="apple-callout" style={{ fontSize: '0.82rem', padding: '12px 14px' }}>
          <strong>Constant-Area Proof:</strong> Watch the emerald rectangle reshape as you drag{' '}
          <strong>x</strong>—its area <strong>x × y = {inverseK}</strong> stays locked!
        </div>
      )}
    </>
  );

  const visual = (
    <div className="ch8-visual-stack">
      <div className="ch8-svg-frame">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          width="100%"
          role="img"
          aria-label={
            isDirect
              ? `Direct proportion graph y equals ${directK} x with active point (${x}, ${fmtNum(y)})`
              : `Inverse proportion hyperbola x times y equals ${inverseK} with constant area rectangle at (${x}, ${fmtNum(y)})`
          }
        >
          <defs>
            <linearGradient id="ch8AreaGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34d378" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#34d378" stopOpacity="0.10" />
            </linearGradient>
            <filter id="ch8Glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Gridlines */}
          {xTicks.map((t) => {
            const gx = toSvgX(t);
            return (
              <g key={`xg-${t}`}>
                <line
                  x1={gx}
                  y1={PAD_T}
                  x2={gx}
                  y2={originY}
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth={1}
                />
                <text
                  x={gx}
                  y={originY + 18}
                  textAnchor="middle"
                  fill="#a1a1a6"
                  fontSize="11"
                  fontFamily="var(--font-text)"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {yTicks.map((t) => {
            const gy = toSvgY(t);
            return (
              <g key={`yg-${t}`}>
                <line
                  x1={PAD_L}
                  y1={gy}
                  x2={SVG_W - PAD_R}
                  y2={gy}
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth={1}
                />
                <text
                  x={PAD_L - 10}
                  y={gy + 4}
                  textAnchor="end"
                  fill="#a1a1a6"
                  fontSize="11"
                  fontFamily="var(--font-text)"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={PAD_L}
            y1={originY}
            x2={SVG_W - PAD_R + 6}
            y2={originY}
            stroke="rgba(255,255,255,0.4)"
            strokeWidth={1.5}
          />
          <line
            x1={PAD_L}
            y1={originY}
            x2={PAD_L}
            y2={PAD_T - 6}
            stroke="rgba(255,255,255,0.4)"
            strokeWidth={1.5}
          />

          {/* Axis Labels */}
          <text
            x={PAD_L + PLOT_W / 2}
            y={SVG_H - 8}
            textAnchor="middle"
            fill="#d1d1d6"
            fontSize="12"
            fontWeight="600"
            fontFamily="var(--font-text)"
          >
            {isDirect ? 'Time x (seconds)' : 'Workers x (people)'}
          </text>
          <text
            x={16}
            y={PAD_T + PLOT_H / 2}
            textAnchor="middle"
            fill="#d1d1d6"
            fontSize="12"
            fontWeight="600"
            fontFamily="var(--font-text)"
            transform={`rotate(-90 16 ${PAD_T + PLOT_H / 2})`}
          >
            {isDirect ? 'Distance y (metres)' : 'Time y (days)'}
          </text>

          {/* Direct Mode Visuals */}
          {isDirect && (
            <>
              {/* Optional non-proportional offset line y = kx + 8 */}
              {showOffsetLine && (
                <g>
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(offsetC)}
                    x2={toSvgX(10)}
                    y2={toSvgY(directK * 10 + offsetC)}
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="6 5"
                    opacity={0.85}
                  />
                  <circle cx={toSvgX(0)} cy={toSvgY(offsetC)} r={4} fill="#f59e0b" />
                  <text
                    x={toSvgX(0) + 10}
                    y={toSvgY(offsetC) - 6}
                    fill="#fbbf24"
                    fontSize="11"
                    fontWeight="600"
                  >
                    y = {fmtNum(directK)}x + {offsetC} (misses origin!)
                  </text>
                </g>
              )}

              {/* Shaded rise/run triangle */}
              <polygon
                points={`${originX},${originY} ${ptX},${originY} ${ptX},${ptY}`}
                fill="url(#ch8AreaGrad)"
              />

              {/* Direct line y = kx */}
              <line
                x1={originX}
                y1={originY}
                x2={toSvgX(10)}
                y2={toSvgY(directK * 10)}
                stroke="#34d378"
                strokeWidth={3}
                strokeLinecap="round"
              />

              {/* Origin highlight */}
              <circle
                cx={originX}
                cy={originY}
                r={5}
                fill="#141417"
                stroke="#34d378"
                strokeWidth={2.2}
              />
              <text
                x={originX + 10}
                y={originY - 8}
                fill="#6ee7a8"
                fontSize="10.5"
                fontWeight="600"
              >
                Origin (0, 0)
              </text>
            </>
          )}

          {/* Inverse Mode Visuals */}
          {!isDirect && (
            <>
              {/* Constant-area rectangle */}
              <rect
                x={originX}
                y={ptY}
                width={rectW}
                height={rectH}
                fill="url(#ch8AreaGrad)"
                stroke="#34d378"
                strokeWidth={1.5}
                strokeDasharray="5 4"
                rx={2}
              />

              {/* Area label inside rectangle when space permits */}
              {rectW >= 92 && rectH >= 34 && (
                <text
                  x={originX + rectW / 2}
                  y={ptY + rectH / 2 + 4}
                  textAnchor="middle"
                  fill="#a7f3d0"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="var(--font-display)"
                >
                  Area = {fmtNum(x)} × {fmtNum(y)} = {inverseK}
                </text>
              )}

              {/* Smooth Hyperbola Curve */}
              <path
                d={hyperbolaPath}
                fill="none"
                stroke="#34d378"
                strokeWidth={3}
                strokeLinecap="round"
              />
            </>
          )}

          {/* Dashed drop-lines to axes */}
          <line
            x1={ptX}
            y1={ptY}
            x2={ptX}
            y2={originY}
            stroke="rgba(52, 211, 120, 0.55)"
            strokeWidth={1.4}
            strokeDasharray="4 4"
          />
          <line
            x1={originX}
            y1={ptY}
            x2={ptX}
            y2={ptY}
            stroke="rgba(52, 211, 120, 0.55)"
            strokeWidth={1.4}
            strokeDasharray="4 4"
          />

          {/* Active Point */}
          <circle
            cx={ptX}
            cy={ptY}
            r={11}
            fill="rgba(52, 211, 120, 0.24)"
            filter="url(#ch8Glow)"
          />
          <circle cx={ptX} cy={ptY} r={6} fill="#34d378" stroke="#ffffff" strokeWidth={2} />

          {/* Floating coordinate pill */}
          <g transform={`translate(${labelX}, ${labelY})`}>
            <rect
              width={labelW}
              height={labelH}
              rx={8}
              fill="rgba(22, 22, 26, 0.94)"
              stroke="rgba(52, 211, 120, 0.6)"
              strokeWidth={1}
            />
            <text
              x={labelW / 2}
              y={17}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-display)"
            >
              ({fmtNum(x)}, {fmtNum(y)})
            </text>
          </g>
        </svg>
      </div>

      {/* Live Value & Invariant Table */}
      <div>
        <div className="ch8-live-table-caption">
          <span>
            Live Table · {isDirect ? 'Distance vs. Time' : 'Workers vs. Days'}
          </span>
          <span className="ch8-invariant-badge">
            {isDirect ? `Invariant y / x = ${fmtNum(directK)} ✓` : `Invariant x · y = ${inverseK} ✓`}
          </span>
        </div>

        <div className="apple-table-wrap">
          <table className="apple-table">
            <thead>
              <tr>
                <th>Quantity</th>
                {tableSamples.map((s) => (
                  <th
                    key={`h-${s.x}`}
                    className={s.isCurrent ? 'ch8-table-highlight' : undefined}
                  >
                    x = {fmtNum(s.x)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{isDirect ? 'y (m)' : 'y (days)'}</td>
                {tableSamples.map((s) => (
                  <td
                    key={`y-${s.x}`}
                    className={s.isCurrent ? 'ch8-table-highlight' : undefined}
                  >
                    {fmtNum(s.y)}
                  </td>
                ))}
              </tr>
              <tr>
                <td>{isDirect ? 'y ÷ x' : 'x × y'}</td>
                {tableSamples.map((s) => (
                  <td
                    key={`inv-${s.x}`}
                    className={s.isCurrent ? 'ch8-table-highlight' : undefined}
                    style={{ color: '#6ee7a8', fontWeight: 600 }}
                  >
                    {fmtNum(k)}
                  </td>
                ))}
              </tr>
              {isDirect && showOffsetLine && (
                <tr>
                  <td style={{ color: '#fbbf24' }}>(kx + {offsetC}) ÷ x</td>
                  {tableSamples.map((s) => (
                    <td key={`off-${s.x}`} style={{ color: '#fbbf24' }}>
                      {fmtNum(s.offsetY / s.x)}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Equation</div>
        <div className="apple-readout-val">
          <MathFormula
            math={isDirect ? `y = ${fmtNum(directK)}x` : `xy = ${inverseK}`}
          />
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Active Point</div>
        <div className="apple-readout-val">
          ({fmtNum(x)}, {fmtNum(y)})
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Invariant Check</div>
        <div className="apple-readout-val" style={{ color: '#34d378' }}>
          {isDirect
            ? `${fmtNum(y)} ÷ ${fmtNum(x)} = ${fmtNum(k)}`
            : `${fmtNum(x)} × ${fmtNum(y)} = ${fmtNum(k)}`}
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">When x Doubles</div>
        <div className="apple-readout-val">
          {isDirect ? 'y doubles (×2)' : 'y halves (÷2)'}
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Lab 1 · §8.3C vs §8.3D"
      title="Direct vs. Inverse Proportion Explorer"
      subtitle="Switch between a constant-ratio line through (0, 0) and a constant-product hyperbola. Drag x or press Double x to watch the invariant hold."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
