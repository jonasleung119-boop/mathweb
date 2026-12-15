import React, { useMemo, useState } from 'react';
import { InteractiveLabShell } from '../../components';
import { OGIVE_DATASETS } from './ch7Data';

/**
 * Exact piecewise-linear interpolation along the cumulative frequency polygon.
 * Given cumulative frequency yTarget in [0, N], finds corresponding x value.
 */
function interpolateXFromCf(
  points: { x: number; cf: number }[],
  yTarget: number
): number {
  if (yTarget <= points[0].cf) return points[0].x;
  const last = points[points.length - 1];
  if (yTarget >= last.cf) return last.x;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    if (yTarget >= p1.cf && yTarget <= p2.cf) {
      const span = p2.cf - p1.cf;
      if (span === 0) return p1.x;
      const t = (yTarget - p1.cf) / span;
      return p1.x + t * (p2.x - p1.x);
    }
  }
  return last.x;
}

/**
 * Given horizontal value xTarget, finds cumulative frequency cf(xTarget) along the polygon.
 */
function interpolateCfFromX(
  points: { x: number; cf: number }[],
  xTarget: number
): number {
  if (xTarget <= points[0].x) return 0;
  const last = points[points.length - 1];
  if (xTarget >= last.x) return last.cf;

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    if (xTarget >= p1.x && xTarget <= p2.x) {
      const t = (xTarget - p1.x) / (p2.x - p1.x);
      return p1.cf + t * (p2.cf - p1.cf);
    }
  }
  return last.cf;
}

/**
 * Monotonic cubic Hermite spline (Fritsch-Carlson) so the smoothed ogive
 * strictly never decreases from left to right.
 */
function buildMonotonicOgivePath(pts: { x: number; y: number }[]): string {
  const n = pts.length;
  if (n < 2) return '';

  const dxs: number[] = [];
  const dys: number[] = [];
  const ms: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    const dy = pts[i + 1].y - pts[i].y;
    dxs.push(dx);
    dys.push(dy);
    ms.push(dy / dx);
  }

  const c1s: number[] = [ms[0]];
  for (let i = 0; i < dxs.length - 1; i++) {
    const m = ms[i];
    const mNext = ms[i + 1];
    if (m * mNext <= 0) {
      c1s.push(0);
    } else {
      const dx = dxs[i];
      const dxNext = dxs[i + 1];
      const common = dx + dxNext;
      c1s.push((3 * common) / ((common + dxNext) / m + (common + dx) / mNext));
    }
  }
  c1s.push(ms[ms.length - 1]);

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = dxs[i] / 3;
    const cp1x = pts[i].x + dx;
    const cp1y = pts[i].y + c1s[i] * dx;
    const cp2x = pts[i + 1].x - dx;
    const cp2y = pts[i + 1].y - c1s[i + 1] * dx;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

const PERCENTILE_CHIPS = [
  { label: 'Q₁ (25%)', p: 25 },
  { label: 'Median (50%)', p: 50 },
  { label: 'Q₃ (75%)', p: 75 },
  { label: 'P₉₀ (90%)', p: 90 },
];

export const CumulativeOgiveLab: React.FC = () => {
  const [datasetId, setDatasetId] = useState<string>(OGIVE_DATASETS[0].id);
  const dataset = useMemo(
    () => OGIVE_DATASETS.find((d) => d.id === datasetId) ?? OGIVE_DATASETS[0],
    [datasetId]
  );

  const [readerMode, setReaderMode] = useState<'percentile' | 'threshold'>('percentile');
  const [curveStyle, setCurveStyle] = useState<'polygon' | 'curve'>('polygon');
  const [percentile, setPercentile] = useState<number>(50);
  const [thresholdFrac, setThresholdFrac] = useState<number>(0.6); // 0..1 across x range

  const pts = dataset.points;
  const totalN = pts[pts.length - 1].cf;
  const xStart = pts[0].x;
  const xEnd = pts[pts.length - 1].x;

  // Quartiles & IQR
  const q1 = useMemo(() => interpolateXFromCf(pts, 0.25 * totalN), [pts, totalN]);
  const median = useMemo(() => interpolateXFromCf(pts, 0.5 * totalN), [pts, totalN]);
  const q3 = useMemo(() => interpolateXFromCf(pts, 0.75 * totalN), [pts, totalN]);
  const iqr = q3 - q1;

  // Active crosshair coordinates
  const activeState = useMemo(() => {
    if (readerMode === 'percentile') {
      const cf = (percentile / 100) * totalN;
      const x = interpolateXFromCf(pts, cf);
      return {
        x,
        cf,
        pctBelow: percentile,
        countBelow: cf,
        countAtLeast: totalN - cf,
        pctAtLeast: 100 - percentile,
      };
    } else {
      const x = xStart + thresholdFrac * (xEnd - xStart);
      const cf = interpolateCfFromX(pts, x);
      const pctBelow = (cf / totalN) * 100;
      return {
        x,
        cf,
        pctBelow,
        countBelow: cf,
        countAtLeast: totalN - cf,
        pctAtLeast: 100 - pctBelow,
      };
    }
  }, [readerMode, percentile, thresholdFrac, totalN, pts, xStart, xEnd]);

  // SVG Layout
  const svgW = 660;
  const svgH = 350;
  const padL = 66;
  const padR = 46;
  const padT = 30;
  const padB = 58;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const baseY = padT + plotH;

  // Give slight left padding for HK zig-zag break before xStart
  const xAxisLeftMargin = 28;
  const toX = (val: number) =>
    padL + xAxisLeftMargin + ((val - xStart) / (xEnd - xStart)) * (plotW - xAxisLeftMargin);
  const toY = (cf: number) => baseY - (cf / totalN) * plotH;

  const svgPts = useMemo(
    () => pts.map((p) => ({ x: toX(p.x), y: toY(p.cf), rawX: p.x, rawCf: p.cf })),
    [pts, xStart, xEnd, totalN]
  );

  const polylineStr = svgPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const smoothPathStr = useMemo(() => buildMonotonicOgivePath(svgPts), [svgPts]);

  // Y-axis ticks (5 nice intervals: 0%, 25%, 50%, 75%, 100% of N)
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
    frac,
    val: Math.round(frac * totalN),
    label: `${Math.round(frac * totalN)}`,
    pctLabel: `${Math.round(frac * 100)}%`,
  }));

  const cx = toX(activeState.x);
  const cy = toY(activeState.cf);

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">Worksheet Dataset</span>
        <div className="apple-segmented" style={{ width: '100%' }}>
          {OGIVE_DATASETS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`apple-segmented-btn ${dataset.id === d.id ? 'is-active' : ''}`}
              onClick={() => setDatasetId(d.id)}
              style={{ flex: '1 1 auto', fontSize: '0.73rem', padding: '6px 8px' }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="apple-control-group">
        <span className="apple-control-label">Reader Mode</span>
        <div className="apple-segmented" style={{ width: '100%' }}>
          <button
            type="button"
            className={`apple-segmented-btn ${readerMode === 'percentile' ? 'is-active' : ''}`}
            onClick={() => setReaderMode('percentile')}
            style={{ flex: 1 }}
          >
            Percentile (Pₖ)
          </button>
          <button
            type="button"
            className={`apple-segmented-btn ${readerMode === 'threshold' ? 'is-active' : ''}`}
            onClick={() => setReaderMode('threshold')}
            style={{ flex: 1 }}
          >
            Threshold (&lt; x vs ≥ x)
          </button>
        </div>
      </div>

      {readerMode === 'percentile' ? (
        <>
          <div className="apple-control-group">
            <div className="apple-control-label">
              <span>Percentile Slider</span>
              <span className="apple-control-value" style={{ color: '#c4b5fd' }}>
                P{percentile} ({percentile}%)
              </span>
            </div>
            <input
              type="range"
              className="apple-slider"
              min={5}
              max={95}
              step={1}
              value={percentile}
              aria-label="Percentile slider"
              onChange={(e) => setPercentile(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <span className="apple-control-label">Quick Jump Chips</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {PERCENTILE_CHIPS.map((chip) => (
                <button
                  key={chip.p}
                  type="button"
                  className={`apple-chip ${percentile === chip.p ? 'is-active' : ''}`}
                  onClick={() => setPercentile(chip.p)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Cutoff Value x</span>
            <span className="apple-control-value" style={{ color: '#34d399' }}>
              {activeState.x.toFixed(dataset.decimals)} {dataset.unit}
            </span>
          </div>
          <input
            type="range"
            className="apple-slider"
            min={0.05}
            max={0.95}
            step={0.01}
            value={thresholdFrac}
            aria-label="Threshold cutoff slider"
            onChange={(e) => setThresholdFrac(Number(e.target.value))}
          />
          <div style={{ fontSize: '0.78rem', color: 'var(--text-on-dark-muted)', lineHeight: 1.45 }}>
            Watch how the <strong style={{ color: '#c4b5fd' }}>purple</strong> lower arrow reads{' '}
            <em>less than x</em>, while the <strong style={{ color: '#34d399' }}>teal</strong>{' '}
            upper bracket shows <em>at least x = N − cf(x)</em>.
          </div>
        </div>
      )}

      <div className="apple-control-group">
        <span className="apple-control-label">Display Style</span>
        <div className="apple-segmented" style={{ width: '100%' }}>
          <button
            type="button"
            className={`apple-segmented-btn ${curveStyle === 'polygon' ? 'is-active' : ''}`}
            onClick={() => setCurveStyle('polygon')}
            style={{ flex: 1 }}
          >
            Polygon (Segments)
          </button>
          <button
            type="button"
            className={`apple-segmented-btn ${curveStyle === 'curve' ? 'is-active' : ''}`}
            onClick={() => setCurveStyle('curve')}
            style={{ flex: 1 }}
          >
            Smooth Curve
          </button>
        </div>
      </div>

      {/* Live Cumulative Table */}
      <div className="apple-table-wrap" style={{ marginTop: 4 }}>
        <table className="apple-table" style={{ fontSize: '0.78rem' }}>
          <thead>
            <tr>
              <th>Less than ({dataset.unit})</th>
              <th style={{ textAlign: 'right' }}>Cum. Freq.</th>
            </tr>
          </thead>
          <tbody>
            {pts.map((row, idx) => (
              <tr key={row.x}>
                <td>
                  {row.x.toFixed(dataset.decimals)}
                  {idx === 0 && (
                    <span
                      style={{
                        marginLeft: 6,
                        fontSize: '0.68rem',
                        color: '#fbbf24',
                        fontWeight: 600,
                      }}
                    >
                      (start)
                    </span>
                  )}
                </td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.cf}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );

  const visual = (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 10,
        }}
      >
        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f5f5f7' }}>
          {dataset.title}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-on-dark-muted)' }}>
          {dataset.sourceNote} · Plotted against upper class boundaries
        </span>
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        width="100%"
        role="img"
        aria-label={`${dataset.title} cumulative frequency curve`}
        style={{ overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="ch7-iqr-band" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Subtle IQR Shaded Band between Q1 and Q3 */}
        <rect
          x={toX(q1)}
          y={padT}
          width={Math.max(0, toX(q3) - toX(q1))}
          height={plotH}
          fill="url(#ch7-iqr-band)"
        />
        <text
          x={(toX(q1) + toX(q3)) / 2}
          y={padT + 14}
          textAnchor="middle"
          fill="#c4b5fd"
          fontSize="10.5"
          fontWeight="600"
          opacity="0.88"
        >
          Middle 50% (IQR = {iqr.toFixed(dataset.decimals)} {dataset.unit})
        </text>

        {/* Horizontal Gridlines & Y-Axis Ticks */}
        {yTicks.map((t) => {
          const y = toY(t.val);
          return (
            <g key={t.val}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke={t.val === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.09)'}
                strokeWidth={t.val === 0 ? 1.5 : 1}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                fill="#d1d1d6"
                fontSize="11.5"
              >
                {t.label}
              </text>
              {/* Right-side % guide */}
              <text
                x={svgW - padR + 8}
                y={y + 4}
                textAnchor="start"
                fill="#86868b"
                fontSize="10.5"
              >
                {t.pctLabel}
              </text>
            </g>
          );
        })}

        {/* Vertical Axis */}
        <line
          x1={padL}
          y1={padT - 8}
          x2={padL}
          y2={baseY}
          stroke="rgba(255,255,255,0.34)"
          strokeWidth={1.5}
        />

        {/* HK S2 Zig-Zag Axis Break near origin */}
        <path
          d={`M ${padL + 3} ${baseY} L ${padL + 7} ${baseY} L ${padL + 10} ${baseY - 6} L ${padL + 14} ${baseY + 6} L ${padL + 17} ${baseY} L ${padL + 22} ${baseY}`}
          fill="none"
          stroke="#a78bfa"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Vertical Gridlines & X-Axis Boundary Ticks */}
        {svgPts.map((pt, i) => (
          <g key={pt.rawX}>
            <line
              x1={pt.x}
              y1={padT}
              x2={pt.x}
              y2={baseY}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 4"
            />
            <line
              x1={pt.x}
              y1={baseY}
              x2={pt.x}
              y2={baseY + 6}
              stroke={i === 0 ? '#fbbf24' : 'rgba(255,255,255,0.45)'}
              strokeWidth={1.2}
            />
            <text
              x={pt.x}
              y={baseY + 21}
              textAnchor="middle"
              fill={i === 0 ? '#fbbf24' : '#d1d1d6'}
              fontSize="11"
              fontWeight={i === 0 ? '600' : '400'}
            >
              {pt.rawX.toFixed(dataset.decimals)}
            </text>
          </g>
        ))}

        {/* Axis Titles */}
        <text
          x={18}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="#d1d1d6"
          fontSize="12"
          fontWeight="600"
          transform={`rotate(-90, 18, ${padT + plotH / 2})`}
        >
          Cumulative Frequency
        </text>
        <text
          x={padL + plotW / 2}
          y={svgH - 8}
          textAnchor="middle"
          fill="#d1d1d6"
          fontSize="12"
          fontWeight="600"
        >
          {dataset.xLabel} (Upper Class Boundaries)
        </text>

        {/* Main Ogive Line / Curve */}
        {curveStyle === 'polygon' ? (
          <polyline
            points={polylineStr}
            fill="none"
            stroke="#a78bfa"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : (
          <path
            d={smoothPathStr}
            fill="none"
            stroke="#a78bfa"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}

        {/* Plotted Upper Boundary Nodes */}
        {svgPts.map((pt, i) => (
          <circle
            key={pt.rawX}
            cx={pt.x}
            cy={pt.y}
            r={i === 0 ? 5 : 4}
            fill={i === 0 ? '#111113' : '#c4b5fd'}
            stroke={i === 0 ? '#fbbf24' : '#7c3aed'}
            strokeWidth={2}
          />
        ))}

        {/* Animated Dashed Crosshairs */}
        <g>
          {/* Horizontal crosshair y -> curve */}
          <line
            x1={padL}
            y1={cy}
            x2={cx}
            y2={cy}
            stroke="#38bdf8"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          {/* Vertical crosshair curve -> x */}
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={baseY}
            stroke="#38bdf8"
            strokeWidth={2}
            strokeDasharray="6 4"
          />

          {/* In Threshold mode, highlight upper tail (N - cf) on y-axis */}
          {readerMode === 'threshold' && activeState.countAtLeast > 0 && (
            <g>
              <line
                x1={padL + 4}
                y1={padT}
                x2={padL + 4}
                y2={cy}
                stroke="#34d399"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <line
                x1={padL + 4}
                y1={cy}
                x2={padL + 4}
                y2={baseY}
                stroke="#a78bfa"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <text
                x={padL + 14}
                y={(padT + cy) / 2 + 4}
                fill="#34d399"
                fontSize="11"
                fontWeight="700"
              >
                ≥ x : {activeState.countAtLeast.toFixed(1)}
              </text>
            </g>
          )}

          {/* Glowing Intersection Marker */}
          <circle cx={cx} cy={cy} r={10} fill="rgba(56, 189, 248, 0.22)" />
          <circle cx={cx} cy={cy} r={5.5} fill="#ffffff" stroke="#38bdf8" strokeWidth={2.5} />

          {/* Floating Value Pill above X-Axis */}
          <rect
            x={Math.min(svgW - padR - 86, Math.max(padL + 4, cx - 40))}
            y={baseY - 26}
            width={80}
            height={22}
            rx={11}
            fill="#0ea5e9"
          />
          <text
            x={Math.min(svgW - padR - 46, Math.max(padL + 44, cx))}
            y={baseY - 11}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="11"
            fontWeight="700"
          >
            {activeState.x.toFixed(dataset.decimals)} {dataset.unit}
          </text>

          {/* Y-Axis CF Pill */}
          <rect
            x={padL - 54}
            y={Math.min(baseY - 22, Math.max(padT, cy - 11))}
            width={46}
            height={22}
            rx={11}
            fill="#7c3aed"
          />
          <text
            x={padL - 31}
            y={Math.min(baseY - 7, Math.max(padT + 15, cy + 4))}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10.5"
            fontWeight="700"
          >
            {activeState.cf.toFixed(1)}
          </text>
        </g>
      </svg>
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">
          {readerMode === 'percentile' ? `Read Value (P${percentile})` : `Cutoff x`}
        </div>
        <div className="apple-readout-val" style={{ color: '#38bdf8' }}>
          {activeState.x.toFixed(dataset.decimals)} {dataset.unit}
        </div>
        <div style={{ fontSize: '0.73rem', color: 'var(--text-on-dark-muted)', marginTop: 2 }}>
          at cum. freq. = {activeState.cf.toFixed(1)} / {totalN}
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">Less Than x (&lt;)</div>
        <div className="apple-readout-val" style={{ color: '#c4b5fd' }}>
          {activeState.countBelow.toFixed(1)} ({activeState.pctBelow.toFixed(1)}%)
        </div>
        <div style={{ fontSize: '0.73rem', color: 'var(--text-on-dark-muted)', marginTop: 2 }}>
          Direct ogive reading
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">At Least x (≥)</div>
        <div className="apple-readout-val" style={{ color: '#34d399' }}>
          {activeState.countAtLeast.toFixed(1)} ({activeState.pctAtLeast.toFixed(1)}%)
        </div>
        <div style={{ fontSize: '0.73rem', color: 'var(--text-on-dark-muted)', marginTop: 2 }}>
          N − cf(x) = {totalN} − {activeState.cf.toFixed(1)}
        </div>
      </div>

      <div className="apple-readout-item">
        <div className="apple-readout-label">Quartiles &amp; IQR</div>
        <div className="apple-readout-val" style={{ fontSize: '1rem' }}>
          IQR = {iqr.toFixed(dataset.decimals)} {dataset.unit}
        </div>
        <div style={{ fontSize: '0.73rem', color: 'var(--text-on-dark-muted)', marginTop: 2 }}>
          Q₁ {q1.toFixed(dataset.decimals)} · Med {median.toFixed(dataset.decimals)} · Q₃{' '}
          {q3.toFixed(dataset.decimals)}
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 2 · §7.3"
      title="Cumulative Frequency Ogive & Percentile Reader"
      subtitle="Drag the percentile slider, snap to Q₁ / Median / Q₃ / P₉₀, or switch to Threshold Mode to see the live crosshairs read counts below x and at least x (N − cf)."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
