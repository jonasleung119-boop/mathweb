import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { InteractiveLabShell } from '../../components';
import { HISTOGRAM_DATASETS } from './ch7Data';

/**
 * Generates a smooth SVG path through vertices using clamped Catmull-Rom -> Cubic Bezier
 * so the frequency curve smoothly kisses the endpoints at y = 0 without dipping negative.
 */
function buildSmoothCurvePath(
  pts: { x: number; y: number }[],
  baselineY: number
): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const tension = 0.22;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    let cp1x = p1.x + (p2.x - p0.x) * tension;
    let cp1y = p1.y + (p2.y - p0.y) * tension;
    let cp2x = p2.x - (p3.x - p1.x) * tension;
    let cp2y = p2.y - (p3.y - p1.y) * tension;

    // Clamp control points so the frequency curve never dips below y=0 (baselineY)
    cp1y = Math.min(baselineY, cp1y);
    cp2y = Math.min(baselineY, cp2y);

    // Keep endpoints tangent smoothly into baseline
    if (i === 0) {
      cp1y = baselineY;
      cp1x = p1.x + (p2.x - p1.x) * 0.45;
    }
    if (i === pts.length - 2) {
      cp2y = baselineY;
      cp2x = p2.x - (p2.x - p1.x) * 0.45;
    }

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function fmtNum(val: number, decimals: number): string {
  return Number.isInteger(val) && decimals === 0 ? String(val) : val.toFixed(decimals);
}

export const HistogramPolygonLab: React.FC = () => {
  const [datasetId, setDatasetId] = useState<string>(HISTOGRAM_DATASETS[0].id);
  const dataset = useMemo(
    () => HISTOGRAM_DATASETS.find((d) => d.id === datasetId) ?? HISTOGRAM_DATASETS[0],
    [datasetId]
  );

  const [freqs, setFreqs] = useState<number[]>(() =>
    HISTOGRAM_DATASETS[0].classes.map((c) => c.defaultFreq)
  );
  const [showHistogram, setShowHistogram] = useState(true);
  const [showPolygon, setShowPolygon] = useState(true);
  const [showCurve, setShowCurve] = useState(false);
  const [axisMode, setAxisMode] = useState<'boundaries' | 'marks'>('boundaries');
  const [activeIdx, setActiveIdx] = useState<number>(2);

  const handleDatasetSwitch = (newId: string) => {
    const next = HISTOGRAM_DATASETS.find((d) => d.id === newId) ?? HISTOGRAM_DATASETS[0];
    setDatasetId(next.id);
    setFreqs(next.classes.map((c) => c.defaultFreq));
    setActiveIdx(2);
  };

  const handleFreqChange = (index: number, value: number) => {
    setFreqs((prev) => prev.map((f, i) => (i === index ? value : f)));
    setActiveIdx(index);
  };

  const handleReset = () => {
    setFreqs(dataset.classes.map((c) => c.defaultFreq));
  };

  // Derived metrics
  const classWidth = Number(
    (dataset.classes[0].upperBoundary - dataset.classes[0].lowerBoundary).toFixed(4)
  );
  const totalN = freqs.reduce((acc, v) => acc + v, 0);
  const maxFreq = Math.max(10, ...freqs);
  const yStep = maxFreq <= 15 ? 3 : maxFreq <= 25 ? 5 : 6;
  const yMax = Math.ceil((maxFreq + 1) / yStep) * yStep;

  // Extra 0-frequency endpoints for polygon/curve
  const firstMark = dataset.classes[0].classMark;
  const lastMark = dataset.classes[dataset.classes.length - 1].classMark;
  const leftZeroMark = Number((firstMark - classWidth).toFixed(2));
  const rightZeroMark = Number((lastMark + classWidth).toFixed(2));

  // SVG coordinate system
  const svgW = 660;
  const svgH = 340;
  const padL = 62;
  const padR = 28;
  const padT = 34;
  const padB = 58;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const baseY = padT + plotH;

  // X range spans from leftZeroMark - 0.35*w to rightZeroMark + 0.35*w so polygon endpoints breathe cleanly
  const xMinVal = leftZeroMark - classWidth * 0.45;
  const xMaxVal = rightZeroMark + classWidth * 0.45;
  const toX = (val: number) => padL + ((val - xMinVal) / (xMaxVal - xMinVal)) * plotW;
  const toY = (f: number) => baseY - (f / yMax) * plotH;

  const yTicks: number[] = [];
  for (let v = 0; v <= yMax; v += yStep) yTicks.push(v);

  const polygonPoints = useMemo(() => {
    const pts = [
      { x: toX(leftZeroMark), y: baseY, val: leftZeroMark, freq: 0, isEndpoint: true, classIdx: -1 },
      ...dataset.classes.map((cls, i) => ({
        x: toX(cls.classMark),
        y: toY(freqs[i]),
        val: cls.classMark,
        freq: freqs[i],
        isEndpoint: false,
        classIdx: i,
      })),
      { x: toX(rightZeroMark), y: baseY, val: rightZeroMark, freq: 0, isEndpoint: true, classIdx: -1 },
    ];
    return pts;
  }, [dataset, freqs, leftZeroMark, rightZeroMark, yMax]);

  const polygonPolylineStr = polygonPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const curvePathStr = useMemo(
    () => buildSmoothCurvePath(polygonPoints, baseY),
    [polygonPoints, baseY]
  );

  // Selected class info for readout
  const safeIdx = Math.min(activeIdx, dataset.classes.length - 1);
  const activeClass = dataset.classes[safeIdx];
  const activeFreq = freqs[safeIdx];
  const boundaryDecimals = dataset.decimals + 1;
  const totalAreaUnits = totalN * classWidth;

  const controls = (
    <>
      <div className="apple-control-group">
        <div className="apple-control-label">
          <span>Dataset Preset</span>
          <button
            type="button"
            className="apple-chip"
            onClick={handleReset}
            title="Reset frequencies to worksheet values"
            style={{ padding: '3px 9px', fontSize: '0.72rem' }}
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>
        <div className="apple-segmented" style={{ width: '100%' }}>
          {HISTOGRAM_DATASETS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`apple-segmented-btn ${dataset.id === d.id ? 'is-active' : ''}`}
              onClick={() => handleDatasetSwitch(d.id)}
              style={{ flex: '1 1 auto', fontSize: '0.74rem', padding: '6px 8px' }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="apple-control-group">
        <span className="apple-control-label">Overlay Layers</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`apple-chip ${showHistogram ? 'is-active' : ''}`}
            onClick={() => setShowHistogram((v) => !v)}
          >
            Histogram Bars
          </button>
          <button
            type="button"
            className={`apple-chip ${showPolygon ? 'is-active' : ''}`}
            onClick={() => setShowPolygon((v) => !v)}
          >
            Frequency Polygon + 0-Ends
          </button>
          <button
            type="button"
            className={`apple-chip ${showCurve ? 'is-active' : ''}`}
            onClick={() => setShowCurve((v) => !v)}
          >
            Smooth Curve
          </button>
        </div>
      </div>

      <div className="apple-control-group">
        <span className="apple-control-label">Horizontal Axis Labels</span>
        <div className="apple-segmented" style={{ width: '100%' }}>
          <button
            type="button"
            className={`apple-segmented-btn ${axisMode === 'boundaries' ? 'is-active' : ''}`}
            onClick={() => setAxisMode('boundaries')}
            style={{ flex: 1 }}
          >
            Class Boundaries
          </button>
          <button
            type="button"
            className={`apple-segmented-btn ${axisMode === 'marks' ? 'is-active' : ''}`}
            onClick={() => setAxisMode('marks')}
            style={{ flex: 1 }}
          >
            Class Marks
          </button>
        </div>
      </div>

      <div className="apple-control-group" style={{ gap: 10 }}>
        <div className="apple-control-label">
          <span>Adjust Class Frequencies</span>
          <span className="apple-control-value">N = {totalN}</span>
        </div>
        {dataset.classes.map((cls, idx) => {
          const isSelected = idx === safeIdx;
          return (
            <div
              key={cls.classMark}
              onClick={() => setActiveIdx(idx)}
              style={{
                padding: '8px 10px',
                borderRadius: 10,
                background: isSelected ? 'rgba(167, 139, 250, 0.14)' : 'rgba(255,255,255,0.03)',
                border: isSelected
                  ? '1px solid rgba(167, 139, 250, 0.45)'
                  : '1px solid rgba(255,255,255,0.06)',
                cursor: 'pointer',
                transition: 'all 160ms ease',
              }}
            >
              <div className="apple-control-label" style={{ marginBottom: 5, fontSize: '0.76rem' }}>
                <span style={{ color: isSelected ? '#ffffff' : 'var(--text-on-dark-muted)' }}>
                  {fmtNum(cls.lowerLimit, dataset.decimals)}–{fmtNum(cls.upperLimit, dataset.decimals)}{' '}
                  {dataset.unit}
                </span>
                <span className="apple-control-value">{freqs[idx]}</span>
              </div>
              <input
                type="range"
                className="apple-slider"
                min={0}
                max={dataset.maxFreqSlider}
                step={1}
                value={freqs[idx]}
                aria-label={`Frequency for ${cls.lowerLimit}-${cls.upperLimit}`}
                onChange={(e) => handleFreqChange(idx, Number(e.target.value))}
              />
            </div>
          );
        })}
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
          Hover or tap any bar / vertex to inspect
        </span>
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        width="100%"
        role="img"
        aria-label={`${dataset.title} interactive histogram and frequency polygon`}
        style={{ overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="ch7-bar-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.42" />
          </linearGradient>
          <linearGradient id="ch7-bar-active" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id="ch7-curve-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Y-Axis Ticks */}
        {yTicks.map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke={tick === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.08)'}
                strokeWidth={tick === 0 ? 1.5 : 1}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                fill="#a1a1a6"
                fontSize="11.5"
                fontFamily="var(--font-text)"
              >
                {tick}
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

        {/* HK S2 Zig-Zag Axis Break symbol near origin (when x doesn't start at 0) */}
        <path
          d={`M ${padL + 4} ${baseY} L ${padL + 9} ${baseY} L ${padL + 12} ${baseY - 6} L ${padL + 16} ${baseY + 6} L ${padL + 19} ${baseY} L ${padL + 24} ${baseY}`}
          fill="none"
          stroke="#a78bfa"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Y Axis Title */}
        <text
          x={18}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="#d1d1d6"
          fontSize="12"
          fontWeight="600"
          transform={`rotate(-90, 18, ${padT + plotH / 2})`}
        >
          Frequency
        </text>

        {/* X Axis Title */}
        <text
          x={padL + plotW / 2}
          y={svgH - 8}
          textAnchor="middle"
          fill="#d1d1d6"
          fontSize="12"
          fontWeight="600"
        >
          {dataset.xLabel} ({axisMode === 'boundaries' ? 'Class Boundaries' : 'Class Marks'})
        </text>

        {/* Histogram Bars (NO GAPS between touching bars!) */}
        {showHistogram &&
          dataset.classes.map((cls, idx) => {
            const x1 = toX(cls.lowerBoundary);
            const x2 = toX(cls.upperBoundary);
            const y = toY(freqs[idx]);
            const h = Math.max(0, baseY - y);
            const isSelected = idx === safeIdx;

            return (
              <g
                key={cls.classMark}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={x1}
                  y={y}
                  width={Math.max(1, x2 - x1)}
                  height={h}
                  fill={isSelected ? 'url(#ch7-bar-active)' : 'url(#ch7-bar-grad)'}
                  stroke={isSelected ? '#e9d5ff' : 'rgba(255,255,255,0.28)'}
                  strokeWidth={isSelected ? 1.8 : 1}
                  style={{ transition: 'all 220ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                {/* Frequency label on top of bar */}
                {freqs[idx] > 0 && (
                  <text
                    x={(x1 + x2) / 2}
                    y={y - 7}
                    textAnchor="middle"
                    fill={isSelected ? '#ffffff' : '#c4b5fd'}
                    fontSize="11.5"
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {freqs[idx]}
                  </text>
                )}
              </g>
            );
          })}

        {/* Smooth Frequency Curve */}
        {showCurve && (
          <g>
            <path
              d={`${curvePathStr} L ${polygonPoints[polygonPoints.length - 1].x.toFixed(1)} ${baseY} L ${polygonPoints[0].x.toFixed(1)} ${baseY} Z`}
              fill="url(#ch7-curve-fill)"
            />
            <path
              d={curvePathStr}
              fill="none"
              stroke="#38bdf8"
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Frequency Polygon + 0-Frequency Endpoints */}
        {showPolygon && (
          <g>
            <polyline
              points={polygonPolylineStr}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={2.6}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {polygonPoints.map((pt, i) => {
              const isSelected = pt.classIdx === safeIdx;
              return (
                <g
                  key={i}
                  onMouseEnter={() => {
                    if (pt.classIdx >= 0) setActiveIdx(pt.classIdx);
                  }}
                  onClick={() => {
                    if (pt.classIdx >= 0) setActiveIdx(pt.classIdx);
                  }}
                  style={{ cursor: pt.classIdx >= 0 ? 'pointer' : 'default' }}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.isEndpoint ? 5.5 : isSelected ? 6.5 : 4.5}
                    fill={pt.isEndpoint ? '#111113' : isSelected ? '#ffffff' : '#f59e0b'}
                    stroke={pt.isEndpoint ? '#fbbf24' : '#f59e0b'}
                    strokeWidth={pt.isEndpoint ? 2.4 : isSelected ? 2.6 : 1.5}
                  />
                  {pt.isEndpoint && (
                    <text
                      x={pt.x}
                      y={pt.y - 11}
                      textAnchor="middle"
                      fill="#fbbf24"
                      fontSize="10"
                      fontWeight="600"
                    >
                      0-end
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* X-Axis Tick Marks & Labels: Boundaries vs Class Marks */}
        {axisMode === 'boundaries' ? (
          <>
            {[
              dataset.classes[0].lowerBoundary,
              ...dataset.classes.map((c) => c.upperBoundary),
            ].map((bVal) => {
              const x = toX(bVal);
              return (
                <g key={`b-${bVal}`}>
                  <line
                    x1={x}
                    y1={baseY}
                    x2={x}
                    y2={baseY + 6}
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth={1.2}
                  />
                  <text
                    x={x}
                    y={baseY + 21}
                    textAnchor="middle"
                    fill="#d1d1d6"
                    fontSize="11"
                  >
                    {fmtNum(bVal, boundaryDecimals)}
                  </text>
                </g>
              );
            })}
          </>
        ) : (
          <>
            {[
              ...(showPolygon || showCurve ? [leftZeroMark] : []),
              ...dataset.classes.map((c) => c.classMark),
              ...(showPolygon || showCurve ? [rightZeroMark] : []),
            ].map((mVal) => {
              const x = toX(mVal);
              const isExtra = mVal === leftZeroMark || mVal === rightZeroMark;
              return (
                <g key={`m-${mVal}`}>
                  <line
                    x1={x}
                    y1={baseY}
                    x2={x}
                    y2={baseY + 6}
                    stroke={isExtra ? '#fbbf24' : 'rgba(255,255,255,0.45)'}
                    strokeWidth={1.2}
                  />
                  <text
                    x={x}
                    y={baseY + 21}
                    textAnchor="middle"
                    fill={isExtra ? '#fbbf24' : '#d1d1d6'}
                    fontSize="11"
                    fontWeight={isExtra ? '600' : '400'}
                  >
                    {fmtNum(mVal, boundaryDecimals)}
                  </text>
                </g>
              );
            })}
          </>
        )}
      </svg>

      {/* Legend Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          marginTop: 10,
          paddingTop: 12,
          borderTop: '1px solid var(--border-dark-subtle)',
          fontSize: '0.78rem',
          color: 'var(--text-on-dark-muted)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: 3,
              background: '#8b5cf6',
              display: 'inline-block',
            }}
          />
          Histogram (no gaps)
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 14,
              height: 2.5,
              borderRadius: 2,
              background: '#f59e0b',
              display: 'inline-block',
            }}
          />
          Frequency Polygon (extra 0-ends at {fmtNum(leftZeroMark, boundaryDecimals)} &amp;{' '}
          {fmtNum(rightZeroMark, boundaryDecimals)})
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 14,
              height: 2.5,
              borderRadius: 2,
              background: '#38bdf8',
              display: 'inline-block',
            }}
          />
          Smooth Frequency Curve
        </span>
      </div>
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Selected Class Limits</div>
        <div className="apple-readout-val">
          {fmtNum(activeClass.lowerLimit, dataset.decimals)}–
          {fmtNum(activeClass.upperLimit, dataset.decimals)} {dataset.unit}
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Class Boundaries [L, U)</div>
        <div className="apple-readout-val" style={{ color: '#c4b5fd' }}>
          {fmtNum(activeClass.lowerBoundary, boundaryDecimals)}–
          {fmtNum(activeClass.upperBoundary, boundaryDecimals)} {dataset.unit}
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Class Mark · Width</div>
        <div className="apple-readout-val">
          {fmtNum(activeClass.classMark, boundaryDecimals)} · {classWidth} {dataset.unit}
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Area Equality Check</div>
        <div className="apple-readout-val" style={{ color: '#fbbf24', fontSize: '1.05rem' }}>
          Hist = Poly = {totalAreaUnits.toFixed(0)} sq.u.
        </div>
        <div style={{ fontSize: '0.73rem', color: 'var(--text-on-dark-muted)', marginTop: 2 }}>
          Freq: {activeFreq} / {totalN} (
          {totalN > 0 ? ((activeFreq / totalN) * 100).toFixed(1) : '0.0'}%)
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 1 · §7.2"
      title="Histogram, Frequency Polygon & Frequency Curve Studio"
      subtitle="Toggle layers independently, switch horizontal axis conventions (Class Boundaries vs Class Marks), and drag any frequency slider to see why the histogram and closed frequency polygon always enclose the exact same area."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
