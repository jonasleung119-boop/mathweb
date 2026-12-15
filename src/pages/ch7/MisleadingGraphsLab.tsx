import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { InteractiveLabShell } from '../../components';

type ScenarioId = 'truncated' | 'area2d' | 'pies';

/* WS 7D Example 2 exact dataset: Monthly expenditure on transportation */
const TRANSPORT_BARS = [
  { label: '$100–200', value: 372 },
  { label: '$200–300', value: 376 },
  { label: '$300–400', value: 381 },
  { label: '$400–500', value: 390 },
];

export const MisleadingGraphsLab: React.FC = () => {
  const [scenario, setScenario] = useState<ScenarioId>('truncated');
  const [honestView, setHonestView] = useState<boolean>(false);
  const [areaCase, setAreaCase] = useState<'rect' | 'tri'>('rect');
  const [schoolATotal, setSchoolATotal] = useState<number>(1000);
  const [schoolBTotal, setSchoolBTotal] = useState<number>(400);

  // Derived Scenario 1 stats (WS 7D Ex. 2)
  const pctIncrease = (((390 - 372) / 372) * 100).toFixed(1); // 4.8%
  const visualRatioTruncated = ((390 - 370) / (372 - 370)).toFixed(1); // 10.0x
  const visualRatioHonest = (390 / 372).toFixed(2); // 1.05x

  // Derived Scenario 2 stats (WS 7D Ex. 3 & Instant Drill 3)
  const areaData =
    areaCase === 'rect'
      ? {
          title: 'Branches of ABC Restaurant (WS 7D Ex. 3)',
          yLabel: 'Branches',
          yMax: 10,
          aLabel: '2018',
          bLabel: '2020',
          aVal: 4,
          bVal: 8,
          actualRatio: 2,
          areaRatio: 4,
          unit: 'branches',
        }
      : {
          title: 'Sales of Beautiful Shampoo (WS 7D Drill 3)',
          yLabel: 'Sales (units)',
          yMax: 3000,
          aLabel: '2019',
          bLabel: '2020',
          aVal: 900,
          bVal: 2700,
          actualRatio: 3,
          areaRatio: 9,
          unit: 'units',
        };

  // Derived Scenario 3 stats (WS 7D Ex. 4)
  const boysA = Math.round(schoolATotal * 0.46);
  const boysB = Math.round(schoolBTotal * 0.51);

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">Select WS §7.4B Scenario</span>
        <div className="apple-segmented" style={{ width: '100%' }}>
          <button
            type="button"
            className={`apple-segmented-btn ${scenario === 'truncated' ? 'is-active' : ''}`}
            onClick={() => setScenario('truncated')}
            style={{ flex: '1 1 auto', fontSize: '0.75rem', padding: '6px 8px' }}
          >
            Truncated Axis
          </button>
          <button
            type="button"
            className={`apple-segmented-btn ${scenario === 'area2d' ? 'is-active' : ''}`}
            onClick={() => setScenario('area2d')}
            style={{ flex: '1 1 auto', fontSize: '0.75rem', padding: '6px 8px' }}
          >
            2D Area Trap
          </button>
          <button
            type="button"
            className={`apple-segmented-btn ${scenario === 'pies' ? 'is-active' : ''}`}
            onClick={() => setScenario('pies')}
            style={{ flex: '1 1 auto', fontSize: '0.75rem', padding: '6px 8px' }}
          >
            Missing Totals
          </button>
        </div>
      </div>

      {/* Main Misleading vs Honest Toggle */}
      <div className="apple-control-group">
        <span className="apple-control-label">Chart Perspective</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            className="apple-pill-btn"
            onClick={() => setHonestView(false)}
            style={{
              background: !honestView ? 'rgba(255, 69, 58, 0.22)' : 'rgba(255,255,255,0.06)',
              borderColor: !honestView ? '#ff453a' : 'rgba(255,255,255,0.12)',
              color: !honestView ? '#ff6961' : 'var(--text-on-dark-muted)',
              fontSize: '0.8rem',
              padding: '10px 12px',
            }}
          >
            <AlertTriangle size={15} />
            Misleading
          </button>
          <button
            type="button"
            className="apple-pill-btn"
            onClick={() => setHonestView(true)}
            style={{
              background: honestView ? 'rgba(48, 209, 88, 0.2)' : 'rgba(255,255,255,0.06)',
              borderColor: honestView ? '#30d158' : 'rgba(255,255,255,0.12)',
              color: honestView ? '#30d158' : 'var(--text-on-dark-muted)',
              fontSize: '0.8rem',
              padding: '10px 12px',
            }}
          >
            <CheckCircle2 size={15} />
            Honest
          </button>
        </div>
      </div>

      {scenario === 'area2d' && (
        <div className="apple-control-group">
          <span className="apple-control-label">2D Shape Example</span>
          <div className="apple-segmented" style={{ width: '100%' }}>
            <button
              type="button"
              className={`apple-segmented-btn ${areaCase === 'rect' ? 'is-active' : ''}`}
              onClick={() => setAreaCase('rect')}
              style={{ flex: 1, fontSize: '0.76rem' }}
            >
              Rectangles (2× → 4×)
            </button>
            <button
              type="button"
              className={`apple-segmented-btn ${areaCase === 'tri' ? 'is-active' : ''}`}
              onClick={() => setAreaCase('tri')}
              style={{ flex: 1, fontSize: '0.76rem' }}
            >
              Triangles (3× → 9×)
            </button>
          </div>
        </div>
      )}

      {scenario === 'pies' && (
        <>
          <div className="apple-control-group">
            <div className="apple-control-label">
              <span>School A Total Students</span>
              <span className="apple-control-value">{honestView ? schoolATotal : 'Hidden'}</span>
            </div>
            <input
              type="range"
              className="apple-slider"
              min={200}
              max={1200}
              step={50}
              disabled={!honestView}
              value={schoolATotal}
              aria-label="School A total students"
              onChange={(e) => setSchoolATotal(Number(e.target.value))}
            />
          </div>
          <div className="apple-control-group">
            <div className="apple-control-label">
              <span>School B Total Students</span>
              <span className="apple-control-value">{honestView ? schoolBTotal : 'Hidden'}</span>
            </div>
            <input
              type="range"
              className="apple-slider"
              min={200}
              max={1200}
              step={50}
              disabled={!honestView}
              value={schoolBTotal}
              aria-label="School B total students"
              onChange={(e) => setSchoolBTotal(Number(e.target.value))}
            />
          </div>
        </>
      )}

      <div
        className="apple-callout"
        style={{
          fontSize: '0.82rem',
          background: honestView ? 'rgba(48, 209, 88, 0.1)' : 'rgba(255, 69, 58, 0.1)',
          borderColor: honestView ? 'rgba(48, 209, 88, 0.3)' : 'rgba(255, 69, 58, 0.3)',
        }}
      >
        {scenario === 'truncated' &&
          (honestView
            ? 'With a zero baseline, the 4 bars look nearly identical — faithfully reflecting that 390 is only +4.8% higher than 372.'
            : 'By chopping off 0 to 370 on the vertical axis, 390 appears 10× taller than 372 — even though the underlying numbers never changed!')}
        {scenario === 'area2d' &&
          (honestView
            ? `Equal-width bars ensure visual area is strictly proportional to height (${areaData.actualRatio}×).`
            : `Scaling BOTH width and height by ${areaData.actualRatio}× inflates the 2D area by ${areaData.actualRatio}² = ${areaData.areaRatio}×!`)}
        {scenario === 'pies' &&
          (honestView
            ? `Now that total enrollments are revealed, School A has ${boysA} boys while School B has ${boysB} boys — proving 51% does NOT guarantee more boys than 46%!`
            : 'Both pie charts omit total enrollments, tempting readers to think 51% in School B must mean more boys than 46% in School A.')}
      </div>
    </>
  );

  /* ---------------- Visual SVG for each scenario ---------------- */
  const renderTruncatedSvg = () => {
    const svgW = 620;
    const svgH = 310;
    const padL = 62;
    const padR = 26;
    const padT = 32;
    const padB = 52;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const baseY = padT + plotH;

    const yMin = honestView ? 0 : 370;
    const yMax = honestView ? 420 : 395;
    const yTicks = honestView ? [0, 100, 200, 300, 400] : [370, 375, 380, 385, 390];
    const toY = (v: number) => baseY - ((v - yMin) / (yMax - yMin)) * plotH;
    const barW = plotW / TRANSPORT_BARS.length;

    return (
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" role="img" aria-label="Truncated vs zero-baseline histogram comparison">
        {yTicks.map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke={tick === yMin ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.08)'}
                strokeWidth={tick === yMin ? 1.5 : 1}
              />
              <text x={padL - 10} y={y + 4} textAnchor="end" fill={tick === 370 && !honestView ? '#ff6961' : '#a1a1a6'} fontSize="11.5" fontWeight={tick === 370 && !honestView ? '700' : '400'}>
                {tick}
              </text>
            </g>
          );
        })}

        <line x1={padL} y1={padT - 6} x2={padL} y2={baseY} stroke="rgba(255,255,255,0.34)" strokeWidth={1.5} />

        {/* Warning badge when truncated */}
        {!honestView && (
          <g>
            <rect x={padL + 10} y={padT - 4} width={220} height={24} rx={12} fill="rgba(255, 69, 58, 0.18)" stroke="#ff453a" />
            <text x={padL + 120} y={padT + 12} textAnchor="middle" fill="#ff6961" fontSize="11" fontWeight="700">
              ⚠ Vertical axis starts at 370 (not 0)!
            </text>
          </g>
        )}

        {TRANSPORT_BARS.map((b, i) => {
          const x = padL + i * barW;
          const y = toY(b.value);
          const h = Math.max(2, baseY - y);
          const isExtreme = i === 0 || i === 3;
          return (
            <g key={b.label}>
              <rect
                x={x + 2}
                y={y}
                width={barW - 4}
                height={h}
                rx={4}
                fill={
                  honestView
                    ? isExtreme
                      ? '#30d158'
                      : 'rgba(48, 209, 88, 0.55)'
                    : isExtreme
                      ? '#ff453a'
                      : 'rgba(255, 69, 58, 0.48)'
                }
                style={{ transition: 'all 360ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <text
                x={x + barW / 2}
                y={y - 7}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="700"
                style={{ transition: 'all 360ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                {b.value}
              </text>
              <text x={x + barW / 2} y={baseY + 20} textAnchor="middle" fill="#d1d1d6" fontSize="11.5">
                {b.label}
              </text>
            </g>
          );
        })}

        <text x={padL + plotW / 2} y={svgH - 8} textAnchor="middle" fill="#a1a1a6" fontSize="12" fontWeight="600">
          Monthly Expenditure on Transportation ($)
        </text>
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="#a1a1a6"
          fontSize="12"
          fontWeight="600"
          transform={`rotate(-90, 16, ${padT + plotH / 2})`}
        >
          Frequency
        </text>
      </svg>
    );
  };

  const renderArea2dSvg = () => {
    const svgW = 620;
    const svgH = 310;
    const padL = 66;
    const padR = 30;
    const padT = 32;
    const padB = 50;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const baseY = padT + plotH;

    const toY = (v: number) => baseY - (v / areaData.yMax) * plotH;
    const yA = toY(areaData.aVal);
    const yB = toY(areaData.bVal);
    const hA = baseY - yA;
    const hB = baseY - yB;

    const cxA = padL + plotW * 0.28;
    const cxB = padL + plotW * 0.72;

    // Equal width in Honest view; width scales proportionally to height in Misleading view!
    const wA = honestView ? 76 : areaCase === 'rect' ? 68 : 64;
    const wB = honestView ? 76 : wA * areaData.actualRatio;

    const yTicks =
      areaCase === 'rect' ? [0, 2, 4, 6, 8, 10] : [0, 1000, 2000, 3000];

    return (
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" role="img" aria-label="2D area distortion vs honest equal-width comparison">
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
              <text x={padL - 10} y={y + 4} textAnchor="end" fill="#a1a1a6" fontSize="11.5">
                {tick.toLocaleString()}
              </text>
            </g>
          );
        })}
        <line x1={padL} y1={padT - 6} x2={padL} y2={baseY} stroke="rgba(255,255,255,0.34)" strokeWidth={1.5} />

        {/* Shapes */}
        {honestView || areaCase === 'rect' ? (
          <>
            <rect
              x={cxA - wA / 2}
              y={yA}
              width={wA}
              height={hA}
              rx={5}
              fill={honestView ? 'rgba(48, 209, 88, 0.72)' : 'rgba(255, 69, 58, 0.65)'}
              stroke={honestView ? '#30d158' : '#ff6961'}
              strokeWidth={1.6}
              style={{ transition: 'all 340ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            <rect
              x={cxB - wB / 2}
              y={yB}
              width={wB}
              height={hB}
              rx={5}
              fill={honestView ? 'rgba(48, 209, 88, 0.92)' : 'rgba(255, 69, 58, 0.9)'}
              stroke={honestView ? '#86efac' : '#fca5a5'}
              strokeWidth={1.6}
              style={{ transition: 'all 340ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </>
        ) : (
          <>
            <polygon
              points={`${cxA - wA / 2},${baseY} ${cxA + wA / 2},${baseY} ${cxA},${yA}`}
              fill="rgba(255, 69, 58, 0.68)"
              stroke="#ff6961"
              strokeWidth={1.8}
            />
            <polygon
              points={`${cxB - wB / 2},${baseY} ${cxB + wB / 2},${baseY} ${cxB},${yB}`}
              fill="rgba(255, 69, 58, 0.92)"
              stroke="#fca5a5"
              strokeWidth={1.8}
            />
          </>
        )}

        {/* Value & Width annotations */}
        <text x={cxA} y={yA - 10} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
          {areaData.aVal.toLocaleString()}
        </text>
        <text x={cxB} y={yB - 10} textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">
          {areaData.bVal.toLocaleString()}
        </text>

        <text x={cxA} y={baseY + 22} textAnchor="middle" fill="#d1d1d6" fontSize="12" fontWeight="600">
          {areaData.aLabel} ({honestView ? '1× width' : '1× width'})
        </text>
        <text x={cxB} y={baseY + 22} textAnchor="middle" fill="#d1d1d6" fontSize="12" fontWeight="600">
          {areaData.bLabel} ({honestView ? '1× width' : `${areaData.actualRatio}× width!`})
        </text>

        {/* Ratio Pill */}
        <rect
          x={padL + 12}
          y={padT - 4}
          width={248}
          height={24}
          rx={12}
          fill={honestView ? 'rgba(48, 209, 88, 0.16)' : 'rgba(255, 69, 58, 0.18)'}
          stroke={honestView ? '#30d158' : '#ff453a'}
        />
        <text
          x={padL + 136}
          y={padT + 12}
          textAnchor="middle"
          fill={honestView ? '#86efac' : '#fca5a5'}
          fontSize="11"
          fontWeight="700"
        >
          {honestView
            ? `✓ Area ratio = Height ratio = ${areaData.actualRatio}×`
            : `⚠ Height ${areaData.actualRatio}×, but Area = ${areaData.areaRatio}×!`}
        </text>

        <text
          x={18}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="#a1a1a6"
          fontSize="12"
          fontWeight="600"
          transform={`rotate(-90, 18, ${padT + plotH / 2})`}
        >
          {areaData.yLabel}
        </text>
      </svg>
    );
  };

  const renderPiesSvg = () => {
    const svgW = 620;
    const svgH = 310;
    const maxTotal = 1200;
    // In Misleading view both circles are equal radius; in Honest view area is proportional to total N (r ∝ sqrt(N))
    const rA = honestView ? 32 + 54 * Math.sqrt(schoolATotal / maxTotal) : 78;
    const rB = honestView ? 32 + 54 * Math.sqrt(schoolBTotal / maxTotal) : 78;
    const cxA = 165;
    const cxB = 455;
    const cy = 152;

    const pieSlicePath = (cx: number, cyCenter: number, r: number, frac: number) => {
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + frac * 2 * Math.PI;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cyCenter + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cyCenter + r * Math.sin(endAngle);
      const largeArc = frac > 0.5 ? 1 : 0;
      return `M ${cx} ${cyCenter} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
    };

    return (
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" role="img" aria-label="Pie charts comparing percentages without totals vs with totals">
        {/* School A */}
        <g>
          <circle
            cx={cxA}
            cy={cy}
            r={rA}
            fill="rgba(255,255,255,0.12)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.5}
          />
          <path d={pieSlicePath(cxA, cy, rA, 0.46)} fill="#8b5cf6" />
          <text x={cxA} y={32} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
            School A
          </text>
          <text x={cxA} y={50} textAnchor="middle" fill="#a1a1a6" fontSize="11.5">
            {honestView ? `Total = ${schoolATotal.toLocaleString()} students` : 'Total = ? (Unknown)'}
          </text>
          <text x={cxA} y={266} textAnchor="middle" fill="#c4b5fd" fontSize="13" fontWeight="700">
            Boys: 46% {honestView ? `(= ${boysA})` : ''}
          </text>
          <text x={cxA} y={286} textAnchor="middle" fill="#a1a1a6" fontSize="11.5">
            Girls: 54% {honestView ? `(= ${schoolATotal - boysA})` : ''}
          </text>
        </g>

        {/* Center VS Badge */}
        <text x={310} y={148} textAnchor="middle" fill="#86868b" fontSize="13" fontWeight="700">
          vs
        </text>
        <text
          x={310}
          y={170}
          textAnchor="middle"
          fill={honestView ? '#30d158' : '#ff6961'}
          fontSize="12"
          fontWeight="700"
        >
          {honestView
            ? boysA > boysB
              ? 'A has more boys!'
              : boysB > boysA
                ? 'B has more boys!'
                : 'Equal boys!'
            : '51% > 46% ?'}
        </text>

        {/* School B */}
        <g>
          <circle
            cx={cxB}
            cy={cy}
            r={rB}
            fill="rgba(255,255,255,0.12)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.5}
          />
          <path d={pieSlicePath(cxB, cy, rB, 0.51)} fill="#38bdf8" />
          <text x={cxB} y={32} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
            School B
          </text>
          <text x={cxB} y={50} textAnchor="middle" fill="#a1a1a6" fontSize="11.5">
            {honestView ? `Total = ${schoolBTotal.toLocaleString()} students` : 'Total = ? (Unknown)'}
          </text>
          <text x={cxB} y={266} textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">
            Boys: 51% {honestView ? `(= ${boysB})` : ''}
          </text>
          <text x={cxB} y={286} textAnchor="middle" fill="#a1a1a6" fontSize="11.5">
            Girls: 49% {honestView ? `(= ${schoolBTotal - boysB})` : ''}
          </text>
        </g>
      </svg>
    );
  };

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
          {scenario === 'truncated'
            ? 'Monthly Expenditure on Transportation (WS 7D Ex. 2)'
            : scenario === 'area2d'
              ? areaData.title
              : 'Gender of Students in Schools A & B (WS 7D Ex. 4)'}
        </span>
        <span
          style={{
            fontSize: '0.74rem',
            fontWeight: 700,
            padding: '3px 10px',
            borderRadius: 999,
            background: honestView ? 'rgba(48, 209, 88, 0.16)' : 'rgba(255, 69, 58, 0.18)',
            color: honestView ? '#30d158' : '#ff6961',
          }}
        >
          {honestView ? 'HONEST SCALE' : 'MISLEADING VIEW'}
        </span>
      </div>
      {scenario === 'truncated' && renderTruncatedSvg()}
      {scenario === 'area2d' && renderArea2dSvg()}
      {scenario === 'pies' && renderPiesSvg()}
    </div>
  );

  const readout =
    scenario === 'truncated' ? (
      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">Underlying Values</div>
          <div className="apple-readout-val">372 vs 390</div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">True % Difference</div>
          <div className="apple-readout-val" style={{ color: '#30d158' }}>
            +{pctIncrease}%
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Apparent Visual Height</div>
          <div
            className="apple-readout-val"
            style={{ color: honestView ? '#30d158' : '#ff6961' }}
          >
            {honestView ? `${visualRatioHonest}× (Honest)` : `${visualRatioTruncated}× (Inflated!)`}
          </div>
        </div>
      </div>
    ) : scenario === 'area2d' ? (
      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">True Data Ratio</div>
          <div className="apple-readout-val" style={{ color: '#30d158' }}>
            {areaData.actualRatio}× ({areaData.aVal} → {areaData.bVal})
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Displayed Area Ratio</div>
          <div
            className="apple-readout-val"
            style={{ color: honestView ? '#30d158' : '#ff6961' }}
          >
            {honestView ? `${areaData.actualRatio}× (Accurate)` : `${areaData.areaRatio}× (${areaData.actualRatio}² Illusion!)`}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">3D Cube Rule (Bonus)</div>
          <div className="apple-readout-val" style={{ fontSize: '1.05rem', color: '#c4b5fd' }}>
            {areaData.actualRatio}³ = {Math.pow(areaData.actualRatio, 3)}× Volume!
          </div>
        </div>
      </div>
    ) : (
      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">School A Boys (46%)</div>
          <div className="apple-readout-val" style={{ color: '#c4b5fd' }}>
            {honestView ? `${boysA} boys` : 'Unknown'}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">School B Boys (51%)</div>
          <div className="apple-readout-val" style={{ color: '#38bdf8' }}>
            {honestView ? `${boysB} boys` : 'Unknown'}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">Tim&apos;s Claim (&ldquo;B &gt; A&rdquo;)</div>
          <div
            className="apple-readout-val"
            style={{ color: honestView && boysA >= boysB ? '#ff6961' : '#fbbf24', fontSize: '1.05rem' }}
          >
            {honestView
              ? boysA > boysB
                ? 'Disproved! (A > B)'
                : boysA === boysB
                  ? 'Disproved! (A = B)'
                  : 'Only true if B is large enough'
              : 'Cannot conclude!'}
          </div>
        </div>
      </div>
    );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 3 · §7.4B"
      title="Spot the Misleading Graph Studio"
      subtitle="Flip between Misleading View and Honest View on three authentic HK S2 worksheet charts — the numbers never change, yet the visual story transforms completely."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
