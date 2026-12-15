import React, { useState } from 'react';
import {
  ArrowDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { InteractiveLabShell, MathFormula, RichMathText } from '../../components';

type FormulaKey = 'trapezium' | 'temperature' | 'kinematics' | 'rational';
type StudioMode = 'stepper' | 'substitute';

interface RearrangeStep {
  shortLabel: string;
  opBadge: string;
  latex: string;
  explanation: string;
  isFinal?: boolean;
}

interface SliderSpec {
  key: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

interface FormulaPreset {
  id: FormulaKey;
  name: string;
  tag: string;
  targetVar: string;
  originalVar: string;
  originalLatex: string;
  rearrangedLatex: string;
  steps: RearrangeStep[];
  sliders: SliderSpec[];
  compute: (vals: Record<string, number>) => {
    targetVal: number;
    targetDisplay: string;
    rearrangedSubLatex: string;
    originalSubLatex: string;
    originalResultDisplay: string;
    expectedDisplay: string;
  };
}

function fmtNum(n: number): string {
  if (Math.abs(n - Math.round(n)) < 1e-9) {
    return String(Math.round(n));
  }
  return Number(n.toFixed(2)).toString();
}

const FORMULA_PRESETS: FormulaPreset[] = [
  {
    id: 'trapezium',
    name: 'Trapezium Area',
    tag: 'Target [a]',
    targetVar: 'a',
    originalVar: 'A',
    originalLatex: 'A = \\dfrac{(a + b)h}{2}',
    rearrangedLatex: 'a = \\dfrac{2A}{h} - b',
    steps: [
      {
        shortLabel: 'Original',
        opBadge: 'Original Formula (Subject: A)',
        latex: 'A = \\dfrac{(\\textcolor{#38bdf8}{a} + b)h}{2}',
        explanation:
          'We want to isolate the upper base $\\textcolor{#38bdf8}{a}$. First eliminate the fraction denominator $2$.',
      },
      {
        shortLabel: 'Clear ÷2',
        opBadge: 'Clear Fraction (× 2)',
        latex: '2A = (\\textcolor{#38bdf8}{a} + b)h',
        explanation:
          'Multiply both sides by $2$. Now $(\\textcolor{#38bdf8}{a} + b)$ is multiplied by $h$ on the RHS.',
      },
      {
        shortLabel: 'Divide h',
        opBadge: 'Divide Both Sides by h',
        latex: '\\dfrac{2A}{h} = \\textcolor{#38bdf8}{a} + b',
        explanation:
          'Divide both sides by $h$ ($h \\neq 0$) to free $(\\textcolor{#38bdf8}{a} + b)$ cleanly without needing to expand.',
      },
      {
        shortLabel: 'Isolate a',
        opBadge: 'Subtract b · Subject Isolated',
        latex: '\\textcolor{#38bdf8}{a} = \\dfrac{2A}{h} - b',
        explanation:
          'Subtract $b$ from both sides. Now $a$ stands alone on one side and appears nowhere on the other!',
        isFinal: true,
      },
    ],
    sliders: [
      { key: 'A', label: 'Area A', unit: 'cm²', min: 36, max: 120, step: 6, defaultValue: 42 },
      { key: 'b', label: 'Base b', unit: 'cm', min: 2, max: 10, step: 1, defaultValue: 5 },
      { key: 'h', label: 'Height h', unit: 'cm', min: 2, max: 6, step: 2, defaultValue: 6 },
    ],
    compute: (vals) => {
      const { A, b, h } = vals;
      const a = (2 * A) / h - b;
      const aStr = fmtNum(a);
      const checkA = ((a + b) * h) / 2;
      return {
        targetVal: a,
        targetDisplay: `${aStr} cm`,
        rearrangedSubLatex: `a = \\dfrac{2(${A})}{${h}} - ${b} = ${aStr}`,
        originalSubLatex: `A = \\dfrac{(${aStr} + ${b})\\times ${h}}{2} = ${fmtNum(checkA)}`,
        originalResultDisplay: `${fmtNum(checkA)} cm²`,
        expectedDisplay: `${A} cm²`,
      };
    },
  },
  {
    id: 'temperature',
    name: 'Temperature (°F ↔ °C)',
    tag: 'Target [C]',
    targetVar: 'C',
    originalVar: 'F',
    originalLatex: 'F = \\dfrac{9}{5}C + 32',
    rearrangedLatex: 'C = \\dfrac{5(F - 32)}{9}',
    steps: [
      {
        shortLabel: 'Original',
        opBadge: 'Original Formula (Subject: F)',
        latex: 'F = \\dfrac{9}{5}\\textcolor{#38bdf8}{C} + 32',
        explanation:
          'Isolate the term containing $\\textcolor{#38bdf8}{C}$ first by removing the $+32$ constant.',
      },
      {
        shortLabel: 'Subtract 32',
        opBadge: 'Group Target Term (− 32)',
        latex: 'F - 32 = \\dfrac{9}{5}\\textcolor{#38bdf8}{C}',
        explanation:
          'Subtract $32$ from both sides so $\\frac{9}{5}C$ stands alone on the RHS.',
      },
      {
        shortLabel: 'Clear ÷5',
        opBadge: 'Clear Fraction (× 5)',
        latex: '5(F - 32) = 9\\textcolor{#38bdf8}{C}',
        explanation:
          'Multiply the **entire** LHS $(F - 32)$ by $5$ — keep brackets around $(F - 32)$!',
      },
      {
        shortLabel: 'Isolate C',
        opBadge: 'Divide by 9 · Subject Isolated',
        latex: '\\textcolor{#38bdf8}{C} = \\dfrac{5(F - 32)}{9}',
        explanation:
          'Divide both sides by $9$. Test $F = 68^\\circ\\text{F} \\Rightarrow C = 20^\\circ\\text{C}$ or $F = 212^\\circ\\text{F} \\Rightarrow C = 100^\\circ\\text{C}$!',
        isFinal: true,
      },
    ],
    sliders: [
      { key: 'F', label: 'Fahrenheit F', unit: '°F', min: 32, max: 212, step: 9, defaultValue: 68 },
    ],
    compute: (vals) => {
      const { F } = vals;
      const C = (5 * (F - 32)) / 9;
      const cStr = fmtNum(C);
      const checkF = (9 / 5) * C + 32;
      return {
        targetVal: C,
        targetDisplay: `${cStr} °C`,
        rearrangedSubLatex: `C = \\dfrac{5(${F} - 32)}{9} = ${cStr}`,
        originalSubLatex: `F = \\dfrac{9}{5}(${cStr}) + 32 = ${fmtNum(checkF)}`,
        originalResultDisplay: `${fmtNum(checkF)} °F`,
        expectedDisplay: `${F} °F`,
      };
    },
  },
  {
    id: 'kinematics',
    name: 'Linear Motion',
    tag: 'Target [a]',
    targetVar: 'a',
    originalVar: 'v',
    originalLatex: 'v = u + at',
    rearrangedLatex: 'a = \\dfrac{v - u}{t}',
    steps: [
      {
        shortLabel: 'Original',
        opBadge: 'Original Formula (Subject: v)',
        latex: 'v = u + \\textcolor{#38bdf8}{a}t',
        explanation:
          'Final velocity $v$ equals initial velocity $u$ plus acceleration $\\textcolor{#38bdf8}{a}$ times time $t$. Let us solve for $a$.',
      },
      {
        shortLabel: 'Group at',
        opBadge: 'Group Target Term (− u)',
        latex: 'v - u = \\textcolor{#38bdf8}{a}t',
        explanation:
          'Subtract $u$ from both sides so the term $\\textcolor{#38bdf8}{a}t$ stands alone.',
      },
      {
        shortLabel: 'Isolate a',
        opBadge: 'Divide by t · Subject Isolated',
        latex: '\\textcolor{#38bdf8}{a} = \\dfrac{v - u}{t}',
        explanation:
          'Divide both sides by $t$ ($t \\neq 0$). Acceleration is literally the change in velocity divided by time!',
        isFinal: true,
      },
    ],
    sliders: [
      { key: 'v', label: 'Final velocity v', unit: 'm/s', min: 10, max: 60, step: 2, defaultValue: 32 },
      { key: 'u', label: 'Initial velocity u', unit: 'm/s', min: 0, max: 20, step: 2, defaultValue: 8 },
      { key: 't', label: 'Time t', unit: 's', min: 1, max: 10, step: 1, defaultValue: 4 },
    ],
    compute: (vals) => {
      const { v, u, t } = vals;
      const a = (v - u) / t;
      const aStr = fmtNum(a);
      const checkV = u + a * t;
      return {
        targetVal: a,
        targetDisplay: `${aStr} m/s²`,
        rearrangedSubLatex: `a = \\dfrac{${v} - ${u}}{${t}} = ${aStr}`,
        originalSubLatex: `v = ${u} + (${aStr})(${t}) = ${fmtNum(checkV)}`,
        originalResultDisplay: `${fmtNum(checkV)} m/s`,
        expectedDisplay: `${v} m/s`,
      };
    },
  },
  {
    id: 'rational',
    name: 'Rational Formula (x Twice!)',
    tag: 'HK S2 Classic',
    targetVar: 'x',
    originalVar: 'y',
    originalLatex: 'y = \\dfrac{ax + b}{x - 1}',
    rearrangedLatex: 'x = \\dfrac{y + b}{y - a}',
    steps: [
      {
        shortLabel: 'Original',
        opBadge: 'Target x Appears TWICE',
        latex: 'y = \\dfrac{a\\textcolor{#38bdf8}{x} + b}{\\textcolor{#38bdf8}{x} - 1}',
        explanation:
          'Classic Hong Kong S2 exam challenge: $\\textcolor{#38bdf8}{x}$ appears in **both** the numerator and denominator! Follow all 5 steps.',
      },
      {
        shortLabel: 'Clear Fraction',
        opBadge: '1. Clear Fraction (× (x − 1))',
        latex: 'y(\\textcolor{#38bdf8}{x} - 1) = a\\textcolor{#38bdf8}{x} + b',
        explanation:
          'Multiply both sides by the denominator $(x - 1)$ to eliminate the algebraic fraction.',
      },
      {
        shortLabel: 'Expand',
        opBadge: '2. Expand Brackets',
        latex: '\\textcolor{#38bdf8}{x}y - y = a\\textcolor{#38bdf8}{x} + b',
        explanation:
          'Distribute $y$ across $(x - 1)$ so every term containing $\\textcolor{#38bdf8}{x}$ is freed from brackets.',
      },
      {
        shortLabel: 'Group x',
        opBadge: '3. Group Target Terms on LHS',
        latex: '\\textcolor{#38bdf8}{x}y - a\\textcolor{#38bdf8}{x} = y + b',
        explanation:
          'Move $ax$ to the LHS and $-y$ to the RHS so **all** $x$-terms sit together on one side.',
      },
      {
        shortLabel: 'Factor x',
        opBadge: '4. Factor Out Target x',
        latex: '\\textcolor{#38bdf8}{x}(y - a) = y + b',
        explanation:
          'The magic step! Extracting $\\textcolor{#38bdf8}{x}$ as a common factor merges two occurrences of $x$ into **one**!',
      },
      {
        shortLabel: 'Divide',
        opBadge: '5. Divide by (y − a) · Done!',
        latex: '\\textcolor{#38bdf8}{x} = \\dfrac{y + b}{y - a}',
        explanation:
          'Divide both sides by $(y - a)$ (where $y \\neq a$). Now $x$ stands completely alone on the LHS!',
        isFinal: true,
      },
    ],
    sliders: [
      { key: 'y', label: 'Value y', min: 5, max: 14, step: 1, defaultValue: 7 },
      { key: 'a', label: 'Coefficient a', min: 1, max: 4, step: 1, defaultValue: 2 },
      { key: 'b', label: 'Constant b', min: 1, max: 10, step: 1, defaultValue: 3 },
    ],
    compute: (vals) => {
      const { y, a, b } = vals;
      const x = (y + b) / (y - a);
      const xStr = fmtNum(x);
      const checkY = (a * x + b) / (x - 1);
      return {
        targetVal: x,
        targetDisplay: `x = ${xStr}`,
        rearrangedSubLatex: `x = \\dfrac{${y} + ${b}}{${y} - ${a}} = ${xStr}`,
        originalSubLatex: `y = \\dfrac{${a}(${xStr}) + ${b}}{${xStr} - 1} = ${fmtNum(checkY)}`,
        originalResultDisplay: `y = ${fmtNum(checkY)}`,
        expectedDisplay: `y = ${y}`,
      };
    },
  },
];

function buildInitialValues(): Record<FormulaKey, Record<string, number>> {
  const out = {} as Record<FormulaKey, Record<string, number>>;
  for (const preset of FORMULA_PRESETS) {
    out[preset.id] = {};
    for (const s of preset.sliders) {
      out[preset.id][s.key] = s.defaultValue;
    }
  }
  return out;
}

const FormulaMiniSvg: React.FC<{
  presetId: FormulaKey;
  vals: Record<string, number>;
  targetVal: number;
}> = ({ presetId, vals, targetVal }) => {
  if (presetId === 'trapezium') {
    const b = vals.b;
    const h = vals.h;
    const a = Math.max(1, targetVal);
    const maxBase = Math.max(a, b, 12);
    const scaleX = 200 / maxBase;
    const topW = Math.max(36, Math.min(200, a * scaleX));
    const botW = Math.max(36, Math.min(200, b * scaleX));
    const drawH = Math.max(46, Math.min(82, h * 12));
    const cx = 180;
    const botY = 104;
    const topY = botY - drawH;
    const pts = `${cx - topW / 2},${topY} ${cx + topW / 2},${topY} ${cx + botW / 2},${botY} ${cx - botW / 2},${botY}`;
    return (
      <svg viewBox="0 0 360 128" width="100%" role="img" aria-label="Scaled trapezium diagram">
        <polygon
          points={pts}
          fill="rgba(56, 189, 248, 0.16)"
          stroke="#38bdf8"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line
          x1={cx}
          y1={topY}
          x2={cx}
          y2={botY}
          stroke="#86efac"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
        <text x={cx} y={topY - 8} textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700">
          a = {fmtNum(targetVal)} cm
        </text>
        <text x={cx} y={botY + 18} textAnchor="middle" fill="#e5e7eb" fontSize="12" fontWeight="600">
          b = {b} cm
        </text>
        <text
          x={cx + 8}
          y={(topY + botY) / 2 + 4}
          fill="#86efac"
          fontSize="11.5"
          fontWeight="600"
        >
          h = {h} cm
        </text>
        <text x="16" y="22" fill="#a1a1a6" fontSize="11" fontWeight="600">
          AREA = {vals.A} cm²
        </text>
      </svg>
    );
  }

  if (presetId === 'temperature') {
    const pct = Math.max(0, Math.min(1, (vals.F - 32) / 180));
    const fillW = 24 + pct * 252;
    return (
      <svg viewBox="0 0 360 108" width="100%" role="img" aria-label="Fahrenheit and Celsius scale">
        <text x="36" y="24" fill="#a1a1a6" fontSize="11" fontWeight="600">
          32°F (0°C · Freezing)
        </text>
        <text x="324" y="24" textAnchor="end" fill="#a1a1a6" fontSize="11" fontWeight="600">
          212°F (100°C · Boiling)
        </text>
        <rect x="36" y="36" width="288" height="22" rx="11" fill="rgba(255,255,255,0.08)" />
        <defs>
          <linearGradient id="ch4-temp-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#fb7185" />
          </linearGradient>
        </defs>
        <rect x="36" y="36" width={fillW} height="22" rx="11" fill="url(#ch4-temp-grad)" />
        <circle cx={36 + fillW} cy="47" r="9" fill="#ffffff" stroke="#008299" strokeWidth="2.5" />
        <text x="180" y="88" textAnchor="middle" fill="#f5f5f7" fontSize="13" fontWeight="700">
          {vals.F}°F  =  {fmtNum(targetVal)}°C
        </text>
      </svg>
    );
  }

  if (presetId === 'kinematics') {
    const uPct = Math.min(1, vals.u / 60);
    const vPct = Math.min(1, vals.v / 60);
    const y1 = 84 - uPct * 50;
    const y2 = 84 - vPct * 50;
    return (
      <svg viewBox="0 0 360 112" width="100%" role="img" aria-label="Velocity change over time">
        <line x1="44" y1="88" x2="320" y2="88" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <line x1="44" y1="20" x2="44" y2="88" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <line x1="44" y1={y1} x2="306" y2={y2} stroke="#38bdf8" strokeWidth="2.8" />
        <circle cx="44" cy={y1} r="5" fill="#f5f5f7" />
        <circle cx="306" cy={y2} r="5" fill="#86efac" />
        <text x="52" y={y1 - 6} fill="#e5e7eb" fontSize="11" fontWeight="600">
          u = {vals.u} m/s
        </text>
        <text x="298" y={Math.max(16, y2 - 8)} textAnchor="end" fill="#86efac" fontSize="11" fontWeight="700">
          v = {vals.v} m/s
        </text>
        <text x="180" y="104" textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontWeight="600">
          Slope a = ({vals.v} − {vals.u}) / {vals.t} = {fmtNum(targetVal)} m/s²  (Δt = {vals.t} s)
        </text>
      </svg>
    );
  }

  // Rational formula visual flow: Original -> Rearranged -> Plug back
  return (
    <svg viewBox="0 0 360 96" width="100%" role="img" aria-label="Bidirectional formula equivalence">
      <rect
        x="12"
        y="16"
        width="136"
        height="64"
        rx="14"
        fill="rgba(56, 189, 248, 0.12)"
        stroke="rgba(56, 189, 248, 0.45)"
        strokeWidth="1.5"
      />
      <text x="80" y="39" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">
        REARRANGED
      </text>
      <text x="80" y="61" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
        x = {fmtNum(targetVal)}
      </text>

      <line x1="154" y1="48" x2="206" y2="48" stroke="#86efac" strokeWidth="2" strokeDasharray="4 3" />
      <polygon points="206,43 214,48 206,53" fill="#86efac" />

      <rect
        x="216"
        y="16"
        width="132"
        height="64"
        rx="14"
        fill="rgba(48, 209, 88, 0.12)"
        stroke="rgba(48, 209, 88, 0.45)"
        strokeWidth="1.5"
      />
      <text x="282" y="39" textAnchor="middle" fill="#86efac" fontSize="10.5" fontWeight="700">
        PLUG-BACK CHECK
      </text>
      <text x="282" y="61" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
        y = {vals.y} ✓
      </text>
    </svg>
  );
};

export const FormulaSubjectStudioLab: React.FC = () => {
  const [formulaId, setFormulaId] = useState<FormulaKey>('rational');
  const [mode, setMode] = useState<StudioMode>('stepper');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [valuesMap, setValuesMap] = useState<Record<FormulaKey, Record<string, number>>>(
    buildInitialValues
  );

  const preset = FORMULA_PRESETS.find((f) => f.id === formulaId) ?? FORMULA_PRESETS[0];
  const currentVals = valuesMap[preset.id];
  const computed = preset.compute(currentVals);
  const currentStep = preset.steps[stepIdx] ?? preset.steps[0];
  const prevStep = stepIdx > 0 ? preset.steps[stepIdx - 1] : null;
  const lastStepIdx = preset.steps.length - 1;

  const handleSelectFormula = (nextId: FormulaKey) => {
    setFormulaId(nextId);
    setStepIdx(0);
  };

  const handleSliderChange = (key: string, nextVal: number) => {
    setValuesMap((prev) => ({
      ...prev,
      [preset.id]: {
        ...prev[preset.id],
        [key]: nextVal,
      },
    }));
  };

  const controls = (
    <div className="ch4-lab-stack">
      <div className="apple-control-group">
        <div className="apple-control-label">
          <span>Studio Mode</span>
        </div>
        <div className="apple-segmented" role="tablist" aria-label="Formula studio mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'stepper'}
            className={`apple-segmented-btn ${mode === 'stepper' ? 'is-active' : ''}`}
            onClick={() => setMode('stepper')}
          >
            Change Subject Stepper
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'substitute'}
            className={`apple-segmented-btn ${mode === 'substitute' ? 'is-active' : ''}`}
            onClick={() => setMode('substitute')}
          >
            Substitute Values
          </button>
        </div>
      </div>

      <div className="apple-control-group">
        <div className="apple-control-label">
          <span>Choose S2 Formula</span>
          <span className="apple-control-value">{preset.tag}</span>
        </div>
        <div className="ch4-lab-preset-list" role="tablist" aria-label="Formula presets">
          {FORMULA_PRESETS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={f.id === formulaId}
              className={`ch4-lab-preset-btn ${f.id === formulaId ? 'is-active' : ''}`}
              onClick={() => handleSelectFormula(f.id)}
            >
              <div className="ch4-lab-preset-top">
                <span className="ch4-lab-preset-name">{f.name}</span>
                <span className="ch4-lab-preset-tag">{f.tag}</span>
              </div>
              <div className="ch4-lab-preset-expr">
                <MathFormula math={f.originalLatex} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {mode === 'stepper' ? (
        <div className="apple-control-group">
          <div className="apple-control-label">
            <span>Transformation Steps</span>
            <span className="apple-control-value tabular-nums">
              {stepIdx + 1} / {preset.steps.length}
            </span>
          </div>
          <div className="ch4-step-rail">
            {preset.steps.map((st, idx) => (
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
      ) : (
        <div className="ch4-lab-stack" style={{ gap: 14 }}>
          {preset.sliders.map((slider) => {
            const val = currentVals[slider.key];
            return (
              <div key={slider.key} className="apple-control-group">
                <div className="apple-control-label">
                  <span>{slider.label}</span>
                  <span className="apple-control-value tabular-nums">
                    {val}
                    {slider.unit ? ` ${slider.unit}` : ''}
                  </span>
                </div>
                <input
                  type="range"
                  className="apple-slider"
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  value={val}
                  aria-label={slider.label}
                  onChange={(e) => handleSliderChange(slider.key, Number(e.target.value))}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const visual =
    mode === 'stepper' ? (
      <div className="ch4-stage-canvas">
        {prevStep && (
          <div className="ch4-stage-prev">
            <span className="ch4-stage-prev-label">Previous Step ({prevStep.shortLabel})</span>
            <MathFormula math={prevStep.latex} />
          </div>
        )}

        <div className="ch4-stage-arrow-row">
          {prevStep && <ArrowDown size={15} color="#7dd3fc" />}
          <span
            className={`ch4-move-badge ${currentStep.isFinal ? 'ch4-move-badge--final' : ''}`}
          >
            {currentStep.isFinal ? <CheckCircle2 size={14} /> : <Sparkles size={14} />}
            <span>{currentStep.opBadge}</span>
          </span>
        </div>

        <div className="ch4-stage-hero">
          <span className="ch4-stage-caption">
            Making {preset.targetVar} the Subject · Step {stepIdx + 1} of {preset.steps.length}
          </span>
          <div className="ch4-stage-math">
            <MathFormula math={currentStep.latex} display />
          </div>
        </div>

        <div className="ch4-legal-box">
          <span className="ch4-legal-label">Algebraic Move</span>
          <p className="ch4-legal-text">
            <RichMathText text={currentStep.explanation} />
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
              disabled={stepIdx === lastStepIdx}
              onClick={() => setStepIdx((i) => Math.min(lastStepIdx, i + 1))}
            >
              <span>{stepIdx === lastStepIdx ? 'Subject Isolated' : 'Next Step'}</span>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="ch4-nav-btns">
            <button
              type="button"
              className="apple-pill-btn apple-pill-btn--secondary"
              onClick={() => setMode('substitute')}
            >
              <SlidersHorizontal size={14} />
              <span>Test with Sliders</span>
            </button>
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
      </div>
    ) : (
      <div className="ch4-stage-canvas">
        <div className="ch4-diagram-box">
          <FormulaMiniSvg
            presetId={preset.id}
            vals={currentVals}
            targetVal={computed.targetVal}
          />
        </div>

        <div className="ch4-sub-cards">
          <div className="ch4-sub-card ch4-sub-card--accent">
            <span className="ch4-sub-tag">1. Rearranged Formula ({preset.targetVar} as Subject)</span>
            <div className="ch4-sub-math">
              <MathFormula math={computed.rearrangedSubLatex} display />
            </div>
            <div className="ch4-sub-result">{computed.targetDisplay}</div>
          </div>

          <div className="ch4-sub-card ch4-sub-card--verify">
            <span className="ch4-sub-tag">2. Plug Back Into Original ({preset.originalVar})</span>
            <div className="ch4-sub-math">
              <MathFormula math={computed.originalSubLatex} display />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <span className="ch4-sub-result">{computed.originalResultDisplay}</span>
              <span className="ch4-match-pill">
                <CheckCircle2 size={14} />
                <span>Matches {computed.expectedDisplay}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="ch4-legal-box">
          <span className="ch4-legal-label">Why Both Formulae Always Agree</span>
          <p className="ch4-legal-text">
            Changing the subject never alters the relationship between variables — it simply rewrites the exact same equation so you can compute{' '}
            <MathFormula math={preset.targetVar} /> in one step!
          </p>
        </div>
      </div>
    );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Original Formula</div>
        <div className="apple-readout-val" style={{ fontSize: '0.98rem' }}>
          <MathFormula math={preset.originalLatex} />
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">New Subject [{preset.targetVar}]</div>
        <div className="apple-readout-val" style={{ fontSize: '0.98rem', color: '#7dd3fc' }}>
          <MathFormula math={preset.rearrangedLatex} />
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Live Computed {preset.targetVar}</div>
        <div className="apple-readout-val" style={{ color: '#86efac' }}>
          {computed.targetDisplay}
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Equivalence Check</div>
        <div className="apple-readout-val" style={{ fontSize: '1rem', color: '#86efac' }}>
          {computed.originalResultDisplay} = {computed.expectedDisplay} ✓
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 2 · §4.2 & §4.3"
      title="Formula & Change-of-Subject Studio"
      subtitle="Step visually through clearing fractions, expanding, grouping, and factoring out a target variable — then drag sliders to verify both forms always match."
      theme="dark"
      layout="split"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
