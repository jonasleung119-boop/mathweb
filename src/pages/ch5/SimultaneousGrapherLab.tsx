import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Infinity as InfinityIcon, RotateCcw } from 'lucide-react';
import { InteractiveLabShell, MathFormula } from '../../components';
import { GRAPHER_PRESETS, type LineCoeffs } from './ch5Data';

const MIN_COORD = -6;
const MAX_COORD = 6;
const SVG_SIZE = 460;
const PAD = 38;
const PLOT_SPAN = SVG_SIZE - PAD * 2;

function toSvgX(x: number): number {
  return PAD + ((x - MIN_COORD) / (MAX_COORD - MIN_COORD)) * PLOT_SPAN;
}

function toSvgY(y: number): number {
  return PAD + ((MAX_COORD - y) / (MAX_COORD - MIN_COORD)) * PLOT_SPAN;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function formatRationalLatex(num: number, den: number): string {
  if (den === 0) return '\\text{undefined}';
  let n = num;
  let d = den;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  if (n === 0) return '0';
  const g = gcd(n, d);
  n /= g;
  d /= g;
  if (d === 1) return `${n}`;
  return n < 0 ? `-\\frac{${Math.abs(n)}}{${d}}` : `\\frac{${n}}{${d}}`;
}

function formatShortNum(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  if (Object.is(rounded, -0) || Math.abs(rounded) < 1e-9) return '0';
  if (Math.abs(rounded - Math.round(rounded)) < 1e-6) {
    return String(Math.round(rounded));
  }
  return Number(rounded.toFixed(2)).toString();
}

function formatLineLatex({ a, b, c }: LineCoeffs): string {
  const terms: string[] = [];

  if (a !== 0) {
    if (a === 1) terms.push('x');
    else if (a === -1) terms.push('-x');
    else terms.push(`${a}x`);
  }

  if (b !== 0) {
    if (terms.length === 0) {
      if (b === 1) terms.push('y');
      else if (b === -1) terms.push('-y');
      else terms.push(`${b}y`);
    } else {
      const sign = b > 0 ? ' + ' : ' - ';
      const absB = Math.abs(b);
      terms.push(`${sign}${absB === 1 ? '' : absB}y`);
    }
  }

  if (terms.length === 0) {
    return `0 = ${c}`;
  }

  return `${terms.join('')} = ${c}`;
}

function formatSlopeLatex({ a, b }: LineCoeffs): string {
  if (b === 0) return '\\text{vertical (undefined)}';
  return formatRationalLatex(-a, b);
}

function formatYInterceptLatex({ b, c }: LineCoeffs): string {
  if (b === 0) return '\\text{none (vertical)}';
  return formatRationalLatex(c, b);
}

interface Point2D {
  x: number;
  y: number;
}

function clipLineToBox({ a, b, c }: LineCoeffs): [Point2D, Point2D] | null {
  if (a === 0 && b === 0) return null;
  const hits: Point2D[] = [];
  const eps = 1e-6;

  const pushUnique = (x: number, y: number) => {
    if (
      x < MIN_COORD - eps ||
      x > MAX_COORD + eps ||
      y < MIN_COORD - eps ||
      y > MAX_COORD + eps
    ) {
      return;
    }
    const cx = Math.max(MIN_COORD, Math.min(MAX_COORD, x));
    const cy = Math.max(MIN_COORD, Math.min(MAX_COORD, y));
    const exists = hits.some(
      (p) => Math.abs(p.x - cx) < 1e-4 && Math.abs(p.y - cy) < 1e-4
    );
    if (!exists) hits.push({ x: cx, y: cy });
  };

  if (b !== 0) {
    pushUnique(MIN_COORD, (c - a * MIN_COORD) / b);
    pushUnique(MAX_COORD, (c - a * MAX_COORD) / b);
  }
  if (a !== 0) {
    pushUnique((c - b * MIN_COORD) / a, MIN_COORD);
    pushUnique((c - b * MAX_COORD) / a, MAX_COORD);
  }

  if (hits.length < 2) return null;
  return [hits[0], hits[1]];
}

function buildThreePoints({ a, b, c }: LineCoeffs): Point2D[] {
  if (a === 0 && b === 0) return [];

  // Vertical line: x = c / a
  if (b === 0) {
    const xVal = c / a;
    return [-2, 0, 2].map((y) => ({ x: xVal, y }));
  }

  // Horizontal line: y = c / b
  if (a === 0) {
    const yVal = c / b;
    return [-2, 0, 2].map((x) => ({ x, y: yVal }));
  }

  // Prefer integer (x, y) pairs within [-5, 5]
  const intPoints: Point2D[] = [];
  for (let x = -5; x <= 5; x++) {
    const num = c - a * x;
    if (num % b === 0) {
      const y = num / b;
      if (y >= -5 && y <= 5) {
        intPoints.push({ x, y });
      }
    }
  }

  if (intPoints.length >= 3) {
    // Pick 3 well-spaced points near the center
    const mid = Math.floor(intPoints.length / 2);
    const left = Math.max(0, mid - 1);
    const right = Math.min(intPoints.length - 1, mid + 1);
    const chosen = [intPoints[left], intPoints[mid], intPoints[right]];
    // If more spread is available, use first, mid, last when span is nice
    if (intPoints.length >= 5) {
      return [
        intPoints[Math.max(0, mid - 2)],
        intPoints[mid],
        intPoints[Math.min(intPoints.length - 1, mid + 2)],
      ];
    }
    return chosen;
  }

  // Fallback: pick 3 evenly spaced x values where y stays inside [-6, 6]
  const fallbackCandidates = [-4, -2, -1, 0, 1, 2, 4];
  const valid: Point2D[] = [];
  for (const x of fallbackCandidates) {
    const y = (c - a * x) / b;
    if (y >= MIN_COORD && y <= MAX_COORD) {
      valid.push({ x, y });
    }
  }
  if (valid.length >= 3) {
    const mid = Math.floor(valid.length / 2);
    return [valid[0], valid[mid], valid[valid.length - 1]];
  }
  return [-1, 0, 1].map((x) => ({ x, y: (c - a * x) / b }));
}

type SystemClassification =
  | {
      kind: 'unique';
      xNum: number;
      yNum: number;
      det: number;
      x: number;
      y: number;
      inBounds: boolean;
    }
  | { kind: 'none'; contradictionLatex: string }
  | { kind: 'infinite'; scaleRatioText: string };

function classifySystem(l1: LineCoeffs, l2: LineCoeffs): SystemClassification {
  const det = l1.a * l2.b - l2.a * l1.b;
  const dx = l1.c * l2.b - l2.c * l1.b;
  const dy = l1.a * l2.c - l2.a * l1.c;

  if (det !== 0) {
    const x = dx / det;
    const y = dy / det;
    const inBounds =
      x >= MIN_COORD && x <= MAX_COORD && y >= MIN_COORD && y <= MAX_COORD;
    return { kind: 'unique', xNum: dx, yNum: dy, det, x, y, inBounds };
  }

  if (dx === 0 && dy === 0) {
    let ratio = 'identical';
    if (l1.a !== 0 && l2.a !== 0) {
      const rLatex = formatRationalLatex(l2.a, l1.a);
      ratio = `L_2 = (${rLatex})\\,L_1`;
    } else if (l1.b !== 0 && l2.b !== 0) {
      const rLatex = formatRationalLatex(l2.b, l1.b);
      ratio = `L_2 = (${rLatex})\\,L_1`;
    }
    return { kind: 'infinite', scaleRatioText: ratio };
  }

  // Parallel lines -> show concrete elimination contradiction
  const diffVal = l1.b !== 0 ? dy : dx;
  return {
    kind: 'none',
    contradictionLatex: `0 = ${Math.abs(diffVal)}`,
  };
}

const GRID_TICKS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];

export const SimultaneousGrapherLab: React.FC = () => {
  const [activePresetId, setActivePresetId] = useState<string>(GRAPHER_PRESETS[0].id);
  const [l1, setL1] = useState<LineCoeffs>(GRAPHER_PRESETS[0].l1);
  const [l2, setL2] = useState<LineCoeffs>(GRAPHER_PRESETS[0].l2);

  const applyPreset = (presetId: string) => {
    const preset = GRAPHER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setL1({ ...preset.l1 });
    setL2({ ...preset.l2 });
  };

  const updateLine = (
    setter: React.Dispatch<React.SetStateAction<LineCoeffs>>,
    key: keyof LineCoeffs,
    value: number
  ) => {
    setActivePresetId('custom');
    setter((prev) => {
      const next = { ...prev, [key]: value };
      // Prevent degenerate 0x + 0y = c
      if (next.a === 0 && next.b === 0) {
        if (key === 'a') next.b = 1;
        else next.a = 1;
      }
      return next;
    });
  };

  const l1Latex = useMemo(() => formatLineLatex(l1), [l1]);
  const l2Latex = useMemo(() => formatLineLatex(l2), [l2]);
  const l1Segment = useMemo(() => clipLineToBox(l1), [l1]);
  const l2Segment = useMemo(() => clipLineToBox(l2), [l2]);
  const l1Points = useMemo(() => buildThreePoints(l1), [l1]);
  const l2Points = useMemo(() => buildThreePoints(l2), [l2]);
  const result = useMemo(() => classifySystem(l1, l2), [l1, l2]);

  // Smart pill placement for intersection label so it never clips SVG border
  const intersectionLabelPos = useMemo(() => {
    if (result.kind !== 'unique' || !result.inBounds) return null;
    const px = toSvgX(result.x);
    const py = toSvgY(result.y);
    const labelText = `(${formatShortNum(result.x)}, ${formatShortNum(result.y)})`;
    const boxW = Math.max(76, labelText.length * 8 + 18);
    const boxH = 26;
    const placeLeft = px > SVG_SIZE - boxW - 22;
    const placeBelow = py < 56;
    const x = placeLeft ? px - boxW - 12 : px + 12;
    const y = placeBelow ? py + 12 : py - boxH - 10;
    return { px, py, x, y, boxW, boxH, labelText };
  }, [result]);

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">Quick Presets</span>
        <div className="ch5-preset-bar" role="group" aria-label="Grapher presets">
          {GRAPHER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`apple-chip ${activePresetId === preset.id ? 'is-active' : ''}`}
              onClick={() => applyPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Line 1 Sliders */}
      <div className="ch5-line-panel ch5-line-panel--l1">
        <div className="ch5-line-panel-head">
          <span className="ch5-line-tag ch5-line1-color">
            <span className="ch5-line-swatch" style={{ background: '#ff9f0a' }} />
            Line L₁
          </span>
          <span className="ch5-line-eq">
            <MathFormula math={l1Latex} />
          </span>
        </div>

        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Coefficient a₁ (x-term)</span>
            <span className="apple-control-value">{l1.a}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            step={1}
            value={l1.a}
            aria-label="Line 1 coefficient a1"
            className="apple-slider ch5-slider-l1"
            onChange={(e) => updateLine(setL1, 'a', Number(e.target.value))}
          />
        </div>

        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Coefficient b₁ (y-term)</span>
            <span className="apple-control-value">{l1.b}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            step={1}
            value={l1.b}
            aria-label="Line 1 coefficient b1"
            className="apple-slider ch5-slider-l1"
            onChange={(e) => updateLine(setL1, 'b', Number(e.target.value))}
          />
        </div>

        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Constant c₁</span>
            <span className="apple-control-value">{l1.c}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            step={1}
            value={l1.c}
            aria-label="Line 1 constant c1"
            className="apple-slider ch5-slider-l1"
            onChange={(e) => updateLine(setL1, 'c', Number(e.target.value))}
          />
        </div>
      </div>

      {/* Line 2 Sliders */}
      <div className="ch5-line-panel ch5-line-panel--l2">
        <div className="ch5-line-panel-head">
          <span className="ch5-line-tag ch5-line2-color">
            <span className="ch5-line-swatch" style={{ background: '#64d2ff' }} />
            Line L₂
          </span>
          <span className="ch5-line-eq">
            <MathFormula math={l2Latex} />
          </span>
        </div>

        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Coefficient a₂ (x-term)</span>
            <span className="apple-control-value">{l2.a}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            step={1}
            value={l2.a}
            aria-label="Line 2 coefficient a2"
            className="apple-slider ch5-slider-l2"
            onChange={(e) => updateLine(setL2, 'a', Number(e.target.value))}
          />
        </div>

        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Coefficient b₂ (y-term)</span>
            <span className="apple-control-value">{l2.b}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            step={1}
            value={l2.b}
            aria-label="Line 2 coefficient b2"
            className="apple-slider ch5-slider-l2"
            onChange={(e) => updateLine(setL2, 'b', Number(e.target.value))}
          />
        </div>

        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Constant c₂</span>
            <span className="apple-control-value">{l2.c}</span>
          </div>
          <input
            type="range"
            min={-6}
            max={6}
            step={1}
            value={l2.c}
            aria-label="Line 2 constant c2"
            className="apple-slider ch5-slider-l2"
            onChange={(e) => updateLine(setL2, 'c', Number(e.target.value))}
          />
        </div>
      </div>

      <button
        type="button"
        className="apple-pill-btn apple-pill-btn--secondary"
        onClick={() => applyPreset(GRAPHER_PRESETS[0].id)}
      >
        <RotateCcw size={15} />
        <span>Reset to WS Example 2</span>
      </button>
    </>
  );

  const visual = (
    <div className="ch5-graph-stage">
      {/* Live Case Status Banner */}
      {result.kind === 'unique' && (
        <div className="ch5-status-banner ch5-status-banner--unique">
          <CheckCircle2 size={20} color="#30d158" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Unique Solution — Intersecting Lines:</strong>{' '}
            <MathFormula
              math={`x = ${formatRationalLatex(result.xNum, result.det)},\\; y = ${formatRationalLatex(result.yNum, result.det)}`}
            />
            {(!Number.isInteger(result.x) || !Number.isInteger(result.y)) && (
              <span style={{ color: '#a1f0b8', marginLeft: 8, fontSize: '0.84rem' }}>
                (≈ {formatShortNum(result.x)}, {formatShortNum(result.y)} — graphical readings are approximate!)
              </span>
            )}
            {!result.inBounds && (
              <div style={{ fontSize: '0.82rem', marginTop: 4, color: '#a1f0b8' }}>
                Note: The intersection lies outside the visible −6 to 6 window, proving algebra finds exact intersections anywhere.
              </div>
            )}
          </div>
        </div>
      )}

      {result.kind === 'none' && (
        <div className="ch5-status-banner ch5-status-banner--none">
          <AlertTriangle size={20} color="#ff6961" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>No Solution — Parallel Lines:</strong> Same slope (
            <MathFormula math={formatSlopeLatex(l1)} />) but different intercepts. The lines
            never cross, and elimination collapses to the contradiction{' '}
            <MathFormula math={result.contradictionLatex} />.
          </div>
        </div>
      )}

      {result.kind === 'infinite' && (
        <div className="ch5-status-banner ch5-status-banner--infinite">
          <InfinityIcon size={20} color="#64d2ff" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Infinitely Many Solutions — Coincident Lines:</strong>{' '}
            <MathFormula math={result.scaleRatioText} /> — both equations draw the exact same
            straight line! Every point on <MathFormula math={l1Latex} /> satisfies both equations
            (elimination gives <MathFormula math="0 = 0" />).
          </div>
        </div>
      )}

      {/* Interactive SVG Cartesian Plane */}
      <div className="ch5-svg-frame">
        <svg
          viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          width="100%"
          role="img"
          aria-label={`Cartesian graph of ${l1Latex} and ${l2Latex}`}
        >
          <defs>
            <clipPath id="ch5-plot-clip">
              <rect x={PAD} y={PAD} width={PLOT_SPAN} height={PLOT_SPAN} />
            </clipPath>
            <marker
              id="ch5-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(255,255,255,0.65)" />
            </marker>
          </defs>

          {/* Subtle Plot Backdrop */}
          <rect
            x={PAD}
            y={PAD}
            width={PLOT_SPAN}
            height={PLOT_SPAN}
            fill="rgba(255,255,255,0.015)"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={1}
          />

          {/* Integer Gridlines */}
          {GRID_TICKS.map((tick) => {
            const xPos = toSvgX(tick);
            const yPos = toSvgY(tick);
            const isZero = tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={xPos}
                  y1={PAD}
                  x2={xPos}
                  y2={SVG_SIZE - PAD}
                  stroke={isZero ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.08)'}
                  strokeWidth={isZero ? 1.5 : 1}
                />
                <line
                  x1={PAD}
                  y1={yPos}
                  x2={SVG_SIZE - PAD}
                  y2={yPos}
                  stroke={isZero ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.08)'}
                  strokeWidth={isZero ? 1.5 : 1}
                />
              </g>
            );
          })}

          {/* Axes with Arrowheads */}
          <line
            x1={PAD - 6}
            y1={toSvgY(0)}
            x2={SVG_SIZE - PAD + 14}
            y2={toSvgY(0)}
            stroke="rgba(255,255,255,0.6)"
            strokeWidth={1.6}
            markerEnd="url(#ch5-arrow)"
          />
          <line
            x1={toSvgX(0)}
            y1={SVG_SIZE - PAD + 6}
            x2={toSvgX(0)}
            y2={PAD - 14}
            stroke="rgba(255,255,255,0.6)"
            strokeWidth={1.6}
            markerEnd="url(#ch5-arrow)"
          />

          {/* Axis Labels */}
          <text
            x={SVG_SIZE - PAD + 22}
            y={toSvgY(0) + 4}
            fill="rgba(255,255,255,0.8)"
            fontSize="13"
            fontStyle="italic"
            fontWeight="600"
          >
            x
          </text>
          <text
            x={toSvgX(0) - 5}
            y={PAD - 20}
            fill="rgba(255,255,255,0.8)"
            fontSize="13"
            fontStyle="italic"
            fontWeight="600"
          >
            y
          </text>

          {/* Tick Numbers (every 2 units for crisp readability, plus 0) */}
          {[-6, -4, -2, 2, 4, 6].map((tick) => (
            <g key={`lbl-${tick}`}>
              <text
                x={toSvgX(tick)}
                y={toSvgY(0) + 16}
                textAnchor="middle"
                fill="rgba(255,255,255,0.48)"
                fontSize="10.5"
              >
                {tick}
              </text>
              <text
                x={toSvgX(0) - 10}
                y={toSvgY(tick) + 4}
                textAnchor="end"
                fill="rgba(255,255,255,0.48)"
                fontSize="10.5"
              >
                {tick}
              </text>
            </g>
          ))}
          <text
            x={toSvgX(0) - 9}
            y={toSvgY(0) + 15}
            textAnchor="end"
            fill="rgba(255,255,255,0.5)"
            fontSize="10.5"
          >
            0
          </text>

          {/* Clipped Lines & Table Points */}
          <g clipPath="url(#ch5-plot-clip)">
            {/* Drop guides for intersection */}
            {result.kind === 'unique' && result.inBounds && (
              <>
                <line
                  x1={toSvgX(result.x)}
                  y1={toSvgY(result.y)}
                  x2={toSvgX(result.x)}
                  y2={toSvgY(0)}
                  stroke="rgba(48, 209, 88, 0.48)"
                  strokeWidth={1.3}
                  strokeDasharray="4 4"
                />
                <line
                  x1={toSvgX(result.x)}
                  y1={toSvgY(result.y)}
                  x2={toSvgX(0)}
                  y2={toSvgY(result.y)}
                  stroke="rgba(48, 209, 88, 0.48)"
                  strokeWidth={1.3}
                  strokeDasharray="4 4"
                />
              </>
            )}

            {/* Line 1 */}
            {l1Segment && (
              <>
                <line
                  x1={toSvgX(l1Segment[0].x)}
                  y1={toSvgY(l1Segment[0].y)}
                  x2={toSvgX(l1Segment[1].x)}
                  y2={toSvgY(l1Segment[1].y)}
                  stroke="rgba(255, 159, 10, 0.22)"
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <line
                  x1={toSvgX(l1Segment[0].x)}
                  y1={toSvgY(l1Segment[0].y)}
                  x2={toSvgX(l1Segment[1].x)}
                  y2={toSvgY(l1Segment[1].y)}
                  stroke="#ff9f0a"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              </>
            )}

            {/* Line 2 (dashed overlap when coincident so both lines remain visible!) */}
            {l2Segment && (
              <>
                <line
                  x1={toSvgX(l2Segment[0].x)}
                  y1={toSvgY(l2Segment[0].y)}
                  x2={toSvgX(l2Segment[1].x)}
                  y2={toSvgY(l2Segment[1].y)}
                  stroke="rgba(100, 210, 255, 0.22)"
                  strokeWidth={8}
                  strokeLinecap="round"
                />
                <line
                  x1={toSvgX(l2Segment[0].x)}
                  y1={toSvgY(l2Segment[0].y)}
                  x2={toSvgX(l2Segment[1].x)}
                  y2={toSvgY(l2Segment[1].y)}
                  stroke="#64d2ff"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeDasharray={result.kind === 'infinite' ? '10 8' : undefined}
                />
              </>
            )}

            {/* Plotted 3-point markers for L1 */}
            {l1Points.map((pt, idx) => (
              <circle
                key={`p1-${idx}`}
                cx={toSvgX(pt.x)}
                cy={toSvgY(pt.y)}
                r={4.2}
                fill="#141416"
                stroke="#ff9f0a"
                strokeWidth={2.2}
              />
            ))}

            {/* Plotted 3-point markers for L2 */}
            {l2Points.map((pt, idx) => (
              <circle
                key={`p2-${idx}`}
                cx={toSvgX(pt.x)}
                cy={toSvgY(pt.y)}
                r={4.2}
                fill="#141416"
                stroke="#64d2ff"
                strokeWidth={2.2}
              />
            ))}
          </g>

          {/* Pulsing Intersection Marker & Coordinate Pill */}
          {intersectionLabelPos && (
            <g>
              <circle
                cx={intersectionLabelPos.px}
                cy={intersectionLabelPos.py}
                r={9}
                fill="rgba(48, 209, 88, 0.35)"
                className="ch5-intersection-pulse"
              />
              <circle
                cx={intersectionLabelPos.px}
                cy={intersectionLabelPos.py}
                r={6}
                fill="#30d158"
                stroke="#ffffff"
                strokeWidth={2}
              />
              <rect
                x={intersectionLabelPos.x}
                y={intersectionLabelPos.y}
                width={intersectionLabelPos.boxW}
                height={intersectionLabelPos.boxH}
                rx={13}
                fill="rgba(20, 20, 22, 0.92)"
                stroke="#30d158"
                strokeWidth={1.3}
              />
              <text
                x={intersectionLabelPos.x + intersectionLabelPos.boxW / 2}
                y={intersectionLabelPos.y + 17}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="700"
              >
                {intersectionLabelPos.labelText}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Live Side-by-Side 3-Point Tables */}
      <div className="ch5-tables-grid">
        <div className="ch5-mini-table-card">
          <div className="ch5-mini-table-title">
            <span className="ch5-line1-color">L₁ 3-Point Table</span>
            <MathFormula math={l1Latex} />
          </div>
          <table className="ch5-val-table">
            <tbody>
              <tr>
                <th>x</th>
                {l1Points.map((pt, idx) => (
                  <td key={idx}>{formatShortNum(pt.x)}</td>
                ))}
              </tr>
              <tr>
                <th>y</th>
                {l1Points.map((pt, idx) => (
                  <td key={idx}>{formatShortNum(pt.y)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="ch5-mini-table-card">
          <div className="ch5-mini-table-title">
            <span className="ch5-line2-color">L₂ 3-Point Table</span>
            <MathFormula math={l2Latex} />
          </div>
          <table className="ch5-val-table">
            <tbody>
              <tr>
                <th>x</th>
                {l2Points.map((pt, idx) => (
                  <td key={idx}>{formatShortNum(pt.x)}</td>
                ))}
              </tr>
              <tr>
                <th>y</th>
                {l2Points.map((pt, idx) => (
                  <td key={idx}>{formatShortNum(pt.y)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Classification</div>
        <div className="apple-readout-val">
          {result.kind === 'unique'
            ? 'Unique Solution'
            : result.kind === 'none'
              ? 'No Solution'
              : 'Infinitely Many'}
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">Exact Solution</div>
        <div className="apple-readout-val" style={{ fontSize: '1.02rem' }}>
          {result.kind === 'unique' ? (
            <MathFormula
              math={`\\left(${formatRationalLatex(result.xNum, result.det)},\\; ${formatRationalLatex(result.yNum, result.det)}\\right)`}
            />
          ) : result.kind === 'none' ? (
            <MathFormula math={'\\varnothing \\;(\\text{parallel})'} />
          ) : (
            <MathFormula math={'\\infty \\;(\\text{same line})'} />
          )}
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">L₁ Slope / y-Int</div>
        <div className="apple-readout-val" style={{ fontSize: '0.98rem', color: '#ffb340' }}>
          <MathFormula math={`m_1 = ${formatSlopeLatex(l1)}`} />
          <span style={{ opacity: 0.45, margin: '0 6px' }}>·</span>
          <MathFormula math={`c = ${formatYInterceptLatex(l1)}`} />
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">L₂ Slope / y-Int</div>
        <div className="apple-readout-val" style={{ fontSize: '0.98rem', color: '#64d2ff' }}>
          <MathFormula math={`m_2 = ${formatSlopeLatex(l2)}`} />
          <span style={{ opacity: 0.45, margin: '0 6px' }}>·</span>
          <MathFormula math={`c = ${formatYInterceptLatex(l2)}`} />
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 1 · Cartesian Plane Studio"
      title="Live Simultaneous Line Grapher"
      subtitle="Drag coefficients for L₁ and L₂ or tap a preset to see how intersecting, parallel, and coincident lines correspond directly to unique, zero, and infinitely many solutions."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
