import React, { useMemo, useState } from 'react';
import { InteractiveLabShell, MathFormula } from '../../components';
import './ch2.css';

type LawId = 'prod' | 'quot' | 'pow' | 'ab' | 'frac' | 'sign';
type StepStage = 'expand' | 'group' | 'law';
type BaseChoice = '2' | '3' | '5' | 'x';
type SecondBaseChoice = '3' | '5' | 'y';

const LAW_TABS: { id: LawId; label: string }[] = [
  { id: 'prod', label: 'aᵐ × aⁿ' },
  { id: 'quot', label: 'aᵐ ÷ aⁿ' },
  { id: 'pow', label: '(aᵐ)ⁿ' },
  { id: 'ab', label: '(ab)ⁿ' },
  { id: 'frac', label: '(a/b)ⁿ' },
  { id: 'sign', label: '(-a)ⁿ vs -aⁿ' },
];

function bigPow(base: number, exp: number): bigint {
  let result = 1n;
  const b = BigInt(base);
  for (let i = 0; i < exp; i += 1) {
    result *= b;
  }
  return result;
}

function formatBig(val: bigint): string {
  return val.toLocaleString('en-US');
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function powTex(base: string, exp: number): string {
  if (exp === 1) return base;
  return `${base}^{${exp}}`;
}

export const IndexLawLab: React.FC = () => {
  const [law, setLaw] = useState<LawId>('prod');
  const [stage, setStage] = useState<StepStage>('group');
  const [baseA, setBaseA] = useState<BaseChoice>('2');
  const [baseB, setBaseB] = useState<SecondBaseChoice>('3');
  const [m, setM] = useState<number>(3);
  const [n, setN] = useState<number>(2);
  const [signBase, setSignBase] = useState<number>(2);
  const [signExp, setSignExp] = useState<number>(6);

  const effectiveM = law === 'pow' ? Math.min(m, 4) : m;
  const effectiveN =
    law === 'pow' ? Math.min(n, 4) : law === 'ab' || law === 'frac' ? Math.min(n, 5) : n;

  const isNumericA = baseA !== 'x';
  const isNumericB = baseB !== 'y';

  const mathSummary = useMemo(() => {
    if (law === 'prod') {
      const total = effectiveM + effectiveN;
      const numVal = isNumericA ? formatBig(bigPow(Number(baseA), total)) : null;
      return {
        ruleLatex: 'a^m \\times a^n = a^{m+n}',
        exprLatex: `${powTex(baseA, effectiveM)} \\times ${powTex(baseA, effectiveN)}`,
        lawStepLatex: `${baseA}^{${effectiveM} + ${effectiveN}} = ${powTex(baseA, total)}${
          numVal ? ` = ${numVal}` : ''
        }`,
        resultLatex: numVal ? `${powTex(baseA, total)} = ${numVal}` : powTex(baseA, total),
        countNote: `${effectiveM} factors + ${effectiveN} factors = ${total} factors of ${baseA}`,
        formulaBadge: 'Law 1 · Product of Powers',
      };
    }

    if (law === 'quot') {
      if (effectiveM > effectiveN) {
        const diff = effectiveM - effectiveN;
        const numVal = isNumericA ? formatBig(bigPow(Number(baseA), diff)) : null;
        return {
          ruleLatex: '\\frac{a^m}{a^n} = a^{m-n} \\quad (m > n)',
          exprLatex: `\\frac{${powTex(baseA, effectiveM)}}{${powTex(baseA, effectiveN)}}`,
          lawStepLatex: `${baseA}^{${effectiveM} - ${effectiveN}} = ${powTex(baseA, diff)}${
            numVal ? ` = ${numVal}` : ''
          }`,
          resultLatex: numVal ? `${powTex(baseA, diff)} = ${numVal}` : powTex(baseA, diff),
          countNote: `${effectiveN} pairs cancel → ${diff} factor${diff === 1 ? '' : 's'} remain in numerator`,
          formulaBadge: 'Law 2 · Quotient (m > n)',
        };
      }
      if (effectiveM < effectiveN) {
        const diff = effectiveN - effectiveM;
        const denomVal = isNumericA ? formatBig(bigPow(Number(baseA), diff)) : null;
        return {
          ruleLatex: '\\frac{a^m}{a^n} = \\frac{1}{a^{n-m}} \\quad (m < n)',
          exprLatex: `\\frac{${powTex(baseA, effectiveM)}}{${powTex(baseA, effectiveN)}}`,
          lawStepLatex: `\\frac{1}{${baseA}^{${effectiveN} - ${effectiveM}}} = \\frac{1}{${powTex(baseA, diff)}}${
            denomVal ? ` = \\frac{1}{${denomVal}}` : ''
          }`,
          resultLatex: denomVal ? `\\frac{1}{${denomVal}}` : `\\frac{1}{${powTex(baseA, diff)}}`,
          countNote: `${effectiveM} pairs cancel → ${diff} factor${diff === 1 ? '' : 's'} remain in denominator`,
          formulaBadge: 'Law 2 · Quotient (m < n)',
        };
      }
      return {
        ruleLatex: '\\frac{a^m}{a^m} = 1 \\quad (a \\neq 0)',
        exprLatex: `\\frac{${powTex(baseA, effectiveM)}}{${powTex(baseA, effectiveN)}}`,
        lawStepLatex: '1',
        resultLatex: '1',
        countNote: `All ${effectiveM} pairs cancel cleanly → equals 1`,
        formulaBadge: 'Law 2 · Equal Indices',
      };
    }

    if (law === 'pow') {
      const total = effectiveM * effectiveN;
      const numVal = isNumericA ? formatBig(bigPow(Number(baseA), total)) : null;
      return {
        ruleLatex: '(a^m)^n = a^{m \\times n}',
        exprLatex: `(${powTex(baseA, effectiveM)})^{${effectiveN}}`,
        lawStepLatex: `${baseA}^{${effectiveM} \\times ${effectiveN}} = ${powTex(baseA, total)}${
          numVal ? ` = ${numVal}` : ''
        }`,
        resultLatex: numVal ? `${powTex(baseA, total)} = ${numVal}` : powTex(baseA, total),
        countNote: `${effectiveN} groups of ${effectiveM} factors = ${total} factors of ${baseA}`,
        formulaBadge: 'Law 3 · Power of a Power',
      };
    }

    if (law === 'ab') {
      const prodBaseTex =
        isNumericA && isNumericB
          ? `${baseA} \\times ${baseB}`
          : isNumericA && !isNumericB
            ? `${baseA}${baseB}`
            : !isNumericA && isNumericB
              ? `${baseB}${baseA}`
              : `${baseA}${baseB}`;
      const expandedLatex =
        isNumericA && isNumericB
          ? `${powTex(baseA, effectiveN)} \\times ${powTex(baseB, effectiveN)} = ${formatBig(
              bigPow(Number(baseA) * Number(baseB), effectiveN),
            )}`
          : isNumericA && !isNumericB
            ? `${powTex(baseA, effectiveN)}${powTex(baseB, effectiveN)} = ${formatBig(
                bigPow(Number(baseA), effectiveN),
              )}${powTex(baseB, effectiveN)}`
            : !isNumericA && isNumericB
              ? `${powTex(baseB, effectiveN)}${powTex(baseA, effectiveN)} = ${formatBig(
                  bigPow(Number(baseB), effectiveN),
                )}${powTex(baseA, effectiveN)}`
              : `${powTex(baseA, effectiveN)}${powTex(baseB, effectiveN)}`;
      const numericRes =
        isNumericA && isNumericB
          ? formatBig(bigPow(Number(baseA) * Number(baseB), effectiveN))
          : `${powTex(baseA, effectiveN)}${powTex(baseB, effectiveN)}`;
      return {
        ruleLatex: '(ab)^n = a^n b^n',
        exprLatex: `(${prodBaseTex})^{${effectiveN}}`,
        lawStepLatex: expandedLatex,
        resultLatex: numericRes,
        countNote: `${effectiveN} pairs regroup into ${effectiveN} copies of ${baseA} and ${effectiveN} copies of ${baseB}`,
        formulaBadge: 'Law 4 · Power of a Product',
      };
    }

    if (law === 'frac') {
      let simplifiedSuffix = '';
      let readoutTex = `\\frac{${powTex(baseA, effectiveN)}}{${powTex(baseB, effectiveN)}}`;
      if (isNumericA && isNumericB) {
        const num = bigPow(Number(baseA), effectiveN);
        const den = bigPow(Number(baseB), effectiveN);
        const g = gcdBig(num, den);
        const sn = num / g;
        const sd = den / g;
        simplifiedSuffix = sd === 1n ? ` = ${formatBig(sn)}` : ` = \\frac{${formatBig(sn)}}{${formatBig(sd)}}`;
        readoutTex = sd === 1n ? formatBig(sn) : `\\frac{${formatBig(sn)}}{${formatBig(sd)}}`;
      } else if (isNumericA && !isNumericB) {
        const num = bigPow(Number(baseA), effectiveN);
        simplifiedSuffix = ` = \\frac{${formatBig(num)}}{${powTex(baseB, effectiveN)}}`;
        readoutTex = `\\frac{${formatBig(num)}}{${powTex(baseB, effectiveN)}}`;
      } else if (!isNumericA && isNumericB) {
        const den = bigPow(Number(baseB), effectiveN);
        simplifiedSuffix = ` = \\frac{${powTex(baseA, effectiveN)}}{${formatBig(den)}}`;
        readoutTex = `\\frac{${powTex(baseA, effectiveN)}}{${formatBig(den)}}`;
      }
      return {
        ruleLatex: '\\left(\\frac{a}{b}\\right)^n = \\frac{a^n}{b^n}',
        exprLatex: `\\left(\\frac{${baseA}}{${baseB}}\\right)^{${effectiveN}}`,
        lawStepLatex: `\\frac{${powTex(baseA, effectiveN)}}{${powTex(baseB, effectiveN)}}${simplifiedSuffix}`,
        resultLatex: readoutTex,
        countNote: `${effectiveN} numerators (${baseA}) over ${effectiveN} denominators (${baseB})`,
        formulaBadge: 'Law 5 · Power of a Quotient',
      };
    }

    // sign mode
    const mag = bigPow(signBase, signExp);
    const isEven = signExp % 2 === 0;
    const withBracketVal = isEven ? `+${formatBig(mag)}` : `-${formatBig(mag)}`;
    const withoutBracketVal = `-${formatBig(mag)}`;
    return {
      ruleLatex: `(-a)^n \\text{ vs. } -a^n`,
      exprLatex: `(-${signBase})^{${signExp}} \\quad \\text{vs.} \\quad -${signBase}^{${signExp}}`,
      lawStepLatex: `(-${signBase})^{${signExp}} = ${withBracketVal}, \\qquad -${signBase}^{${signExp}} = ${withoutBracketVal}`,
      resultLatex: isEven
        ? `${withBracketVal} \\neq ${withoutBracketVal}`
        : `${withBracketVal} = ${withoutBracketVal}`,
      countNote: isEven
        ? `Even index (${signExp}): all ${signExp / 2} pairs of (−)(−) turn positive!`
        : `Odd index (${signExp}): ${Math.floor(signExp / 2)} positive pairs leave one extra (−)!`,
      formulaBadge: isEven ? 'Even Power · Different Values' : 'Odd Power · Same Sign',
    };
  }, [law, baseA, baseB, effectiveM, effectiveN, isNumericA, isNumericB, signBase, signExp]);

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">
          <span>Choose Index Law</span>
        </span>
        <div className="apple-segmented" role="tablist" aria-label="Index law selector">
          {LAW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={law === tab.id}
              className={`apple-segmented-btn ${law === tab.id ? 'is-active' : ''}`}
              onClick={() => setLaw(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {law === 'sign' ? (
        <>
          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-sign-base">
              <span>Base a</span>
              <span className="apple-control-value">{signBase}</span>
            </label>
            <input
              id="ch2-sign-base"
              type="range"
              className="apple-slider"
              min={2}
              max={5}
              step={1}
              value={signBase}
              onChange={(e) => setSignBase(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-sign-exp">
              <span>Index n ({signExp % 2 === 0 ? 'Even' : 'Odd'})</span>
              <span className="apple-control-value">{signExp}</span>
            </label>
            <input
              id="ch2-sign-exp"
              type="range"
              className="apple-slider"
              min={1}
              max={6}
              step={1}
              value={signExp}
              onChange={(e) => setSignExp(Number(e.target.value))}
            />
          </div>
        </>
      ) : (
        <>
          <div className="apple-control-group">
            <span className="apple-control-label">
              <span>Base a</span>
              <span className="apple-control-value">{baseA}</span>
            </span>
            <div className="ch2-chip-row">
              {(['2', '3', '5', 'x'] as BaseChoice[]).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={`apple-chip ${baseA === choice ? 'is-active' : ''}`}
                  onClick={() => setBaseA(choice)}
                >
                  a = {choice}
                </button>
              ))}
            </div>
          </div>

          {(law === 'ab' || law === 'frac') && (
            <div className="apple-control-group">
              <span className="apple-control-label">
                <span>Second Base b</span>
                <span className="apple-control-value">{baseB}</span>
              </span>
              <div className="ch2-chip-row">
                {(['3', '5', 'y'] as SecondBaseChoice[]).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    className={`apple-chip ${baseB === choice ? 'is-active' : ''}`}
                    onClick={() => setBaseB(choice)}
                  >
                    b = {choice}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(law === 'prod' || law === 'quot' || law === 'pow') && (
            <div className="apple-control-group">
              <label className="apple-control-label" htmlFor="ch2-exp-m">
                <span>Index m</span>
                <span className="apple-control-value">{effectiveM}</span>
              </label>
              <input
                id="ch2-exp-m"
                type="range"
                className="apple-slider"
                min={1}
                max={law === 'pow' ? 4 : 6}
                step={1}
                value={effectiveM}
                onChange={(e) => setM(Number(e.target.value))}
              />
            </div>
          )}

          <div className="apple-control-group">
            <label className="apple-control-label" htmlFor="ch2-exp-n">
              <span>Index n</span>
              <span className="apple-control-value">{effectiveN}</span>
            </label>
            <input
              id="ch2-exp-n"
              type="range"
              className="apple-slider"
              min={1}
              max={law === 'pow' ? 4 : law === 'ab' || law === 'frac' ? 5 : 6}
              step={1}
              value={effectiveN}
              onChange={(e) => setN(Number(e.target.value))}
            />
          </div>

          <div className="apple-control-group">
            <span className="apple-control-label">
              <span>Collapse View Stepper</span>
            </span>
            <div className="apple-segmented" role="tablist" aria-label="Collapse step">
              {(
                [
                  { id: 'expand', label: '1. Expand' },
                  { id: 'group', label: '2. Regroup' },
                  { id: 'law', label: '3. Collapse' },
                ] as { id: StepStage; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={stage === s.id}
                  className={`apple-segmented-btn ${stage === s.id ? 'is-active' : ''}`}
                  onClick={() => setStage(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="apple-callout" style={{ padding: '12px 14px', fontSize: '0.84rem' }}>
        <MathFormula math={mathSummary.ruleLatex} display />
      </div>
    </>
  );

  const renderFactorVisual = () => {
    if (law === 'sign') {
      const mag = bigPow(signBase, signExp);
      const isEven = signExp % 2 === 0;
      const items = Array.from({ length: signExp }, (_, i) => i);
      return (
        <div className="ch2-sign-compare-grid">
          <div className={`ch2-sign-card ${isEven ? 'ch2-sign-card--pos' : 'ch2-sign-card--neg'}`}>
            <span className={`ch2-sign-badge ${isEven ? 'ch2-sign-badge--pos' : 'ch2-sign-badge--neg'}`}>
              {isEven ? 'Positive (+)' : 'Negative (−)'} · With Brackets
            </span>
            <MathFormula math={`(-${signBase})^{${signExp}}`} display />
            <div className="ch2-factor-stream">
              {items.map((idx) => (
                <React.Fragment key={idx}>
                  <span className="ch2-factor-chip ch2-factor-chip--neg">−{signBase}</span>
                  {idx < signExp - 1 && <span className="ch2-factor-dot">×</span>}
                </React.Fragment>
              ))}
            </div>
            <MathFormula
              math={`= ${isEven ? '+' : '-'}${formatBig(mag)}`}
              display
            />
            <p className="ch2-step-caption">
              Minus sign is <strong>inside</strong> brackets, so it repeats {signExp} time
              {signExp === 1 ? '' : 's'}.
            </p>
          </div>

          <div className="ch2-sign-card ch2-sign-card--neg">
            <span className="ch2-sign-badge ch2-sign-badge--neg">
              Always Negative (−) · No Brackets
            </span>
            <MathFormula math={`-${signBase}^{${signExp}} = -(${signBase}^{${signExp}})`} display />
            <div className="ch2-factor-stream">
              <span className="ch2-factor-chip ch2-factor-chip--neg">−</span>
              <div className="ch2-factor-group ch2-factor-group--a">
                {items.map((idx) => (
                  <React.Fragment key={idx}>
                    <span className="ch2-factor-chip ch2-factor-chip--blue">{signBase}</span>
                    {idx < signExp - 1 && <span className="ch2-factor-dot">×</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <MathFormula math={`= -${formatBig(mag)}`} display />
            <p className="ch2-step-caption">
              Only <strong>{signBase}</strong> is raised to power {signExp}; the minus sign sits outside once.
            </p>
          </div>
        </div>
      );
    }

    if (law === 'prod') {
      const mList = Array.from({ length: effectiveM }, (_, i) => i);
      const nList = Array.from({ length: effectiveN }, (_, i) => i);
      const total = effectiveM + effectiveN;
      return (
        <div className="ch2-factor-stream">
          {stage === 'law' ? (
            <div className="ch2-factor-group ch2-factor-group--collapsed">
              <MathFormula math={`${powTex(baseA, total)}`} />
              <span style={{ fontSize: '0.8rem', color: '#82c6ff', fontWeight: 600 }}>
                ({total} factors collapsed)
              </span>
            </div>
          ) : stage === 'group' ? (
            <div className="ch2-factor-group ch2-factor-group--collapsed">
              {mList.map((i) => (
                <React.Fragment key={`m-${i}`}>
                  <span className="ch2-factor-chip ch2-factor-chip--blue">{baseA}</span>
                  <span className="ch2-factor-dot">·</span>
                </React.Fragment>
              ))}
              {nList.map((i) => (
                <React.Fragment key={`n-${i}`}>
                  <span className="ch2-factor-chip ch2-factor-chip--green">{baseA}</span>
                  {i < effectiveN - 1 && <span className="ch2-factor-dot">·</span>}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <>
              <div className="ch2-factor-group ch2-factor-group--a">
                {mList.map((i) => (
                  <React.Fragment key={`m-${i}`}>
                    <span className="ch2-factor-chip ch2-factor-chip--blue">{baseA}</span>
                    {i < effectiveM - 1 && <span className="ch2-factor-dot">·</span>}
                  </React.Fragment>
                ))}
              </div>
              <span className="ch2-factor-dot">×</span>
              <div className="ch2-factor-group ch2-factor-group--b">
                {nList.map((i) => (
                  <React.Fragment key={`n-${i}`}>
                    <span className="ch2-factor-chip ch2-factor-chip--green">{baseA}</span>
                    {i < effectiveN - 1 && <span className="ch2-factor-dot">·</span>}
                  </React.Fragment>
                ))}
              </div>
            </>
          )}
        </div>
      );
    }

    if (law === 'quot') {
      const cancelled = Math.min(effectiveM, effectiveN);
      const topList = Array.from({ length: effectiveM }, (_, i) => i);
      const botList = Array.from({ length: effectiveN }, (_, i) => i);

      if (stage === 'law') {
        const resTex =
          effectiveM > effectiveN
            ? powTex(baseA, effectiveM - effectiveN)
            : effectiveM < effectiveN
              ? `\\frac{1}{${powTex(baseA, effectiveN - effectiveM)}}`
              : '1';
        return (
          <div className="ch2-factor-stream">
            <div className="ch2-factor-group ch2-factor-group--collapsed">
              <MathFormula math={resTex} />
              <span style={{ fontSize: '0.8rem', color: '#82c6ff', fontWeight: 600 }}>
                ({cancelled} common pair{cancelled === 1 ? '' : 's'} cancelled)
              </span>
            </div>
          </div>
        );
      }

      return (
        <div className="ch2-fraction-visual">
          <div className="ch2-factor-stream">
            {topList.map((i) => {
              const isCanc = stage === 'group' && i < cancelled;
              return (
                <React.Fragment key={`t-${i}`}>
                  <span
                    className={`ch2-factor-chip ${
                      isCanc ? 'ch2-factor-chip--cancelled' : 'ch2-factor-chip--blue'
                    }`}
                  >
                    {baseA}
                  </span>
                  {i < effectiveM - 1 && <span className="ch2-factor-dot">·</span>}
                </React.Fragment>
              );
            })}
          </div>
          <div className="ch2-fraction-bar" />
          <div className="ch2-factor-stream">
            {botList.map((i) => {
              const isCanc = stage === 'group' && i < cancelled;
              return (
                <React.Fragment key={`b-${i}`}>
                  <span
                    className={`ch2-factor-chip ${
                      isCanc ? 'ch2-factor-chip--cancelled' : 'ch2-factor-chip--green'
                    }`}
                  >
                    {baseA}
                  </span>
                  {i < effectiveN - 1 && <span className="ch2-factor-dot">·</span>}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      );
    }

    if (law === 'pow') {
      const groups = Array.from({ length: effectiveN }, (_, g) => g);
      const inner = Array.from({ length: effectiveM }, (_, i) => i);
      const total = effectiveM * effectiveN;

      if (stage === 'law') {
        return (
          <div className="ch2-factor-stream">
            <div className="ch2-factor-group ch2-factor-group--collapsed">
              <MathFormula math={powTex(baseA, total)} />
              <span style={{ fontSize: '0.8rem', color: '#82c6ff', fontWeight: 600 }}>
                ({effectiveN} × {effectiveM} = {total} factors)
              </span>
            </div>
          </div>
        );
      }

      if (stage === 'group') {
        const all = Array.from({ length: total }, (_, i) => i);
        return (
          <div className="ch2-factor-stream">
            <div className="ch2-factor-group ch2-factor-group--collapsed">
              {all.map((i) => (
                <React.Fragment key={`all-${i}`}>
                  <span className="ch2-factor-chip ch2-factor-chip--blue">{baseA}</span>
                  {i < total - 1 && <span className="ch2-factor-dot">·</span>}
                </React.Fragment>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div className="ch2-factor-stream">
          {groups.map((g) => (
            <React.Fragment key={`g-${g}`}>
              <div className="ch2-factor-group ch2-factor-group--a">
                {inner.map((i) => (
                  <React.Fragment key={`g-${g}-${i}`}>
                    <span className="ch2-factor-chip ch2-factor-chip--blue">{baseA}</span>
                    {i < effectiveM - 1 && <span className="ch2-factor-dot">·</span>}
                  </React.Fragment>
                ))}
              </div>
              {g < effectiveN - 1 && <span className="ch2-factor-dot">×</span>}
            </React.Fragment>
          ))}
        </div>
      );
    }

    if (law === 'ab') {
      const reps = Array.from({ length: effectiveN }, (_, i) => i);

      if (stage === 'law') {
        return (
          <div className="ch2-factor-stream">
            <div className="ch2-factor-group ch2-factor-group--a">
              <MathFormula math={powTex(baseA, effectiveN)} />
            </div>
            <span className="ch2-factor-dot">×</span>
            <div className="ch2-factor-group ch2-factor-group--b">
              <MathFormula math={powTex(baseB, effectiveN)} />
            </div>
          </div>
        );
      }

      if (stage === 'group') {
        return (
          <div className="ch2-factor-stream">
            <div className="ch2-factor-group ch2-factor-group--a">
              {reps.map((i) => (
                <React.Fragment key={`a-${i}`}>
                  <span className="ch2-factor-chip ch2-factor-chip--blue">{baseA}</span>
                  {i < effectiveN - 1 && <span className="ch2-factor-dot">·</span>}
                </React.Fragment>
              ))}
            </div>
            <span className="ch2-factor-dot">×</span>
            <div className="ch2-factor-group ch2-factor-group--b">
              {reps.map((i) => (
                <React.Fragment key={`b-${i}`}>
                  <span className="ch2-factor-chip ch2-factor-chip--green">{baseB}</span>
                  {i < effectiveN - 1 && <span className="ch2-factor-dot">·</span>}
                </React.Fragment>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div className="ch2-factor-stream">
          {reps.map((i) => (
            <React.Fragment key={`pair-${i}`}>
              <div className="ch2-factor-group">
                <span className="ch2-factor-chip ch2-factor-chip--blue">{baseA}</span>
                <span className="ch2-factor-dot">·</span>
                <span className="ch2-factor-chip ch2-factor-chip--green">{baseB}</span>
              </div>
              {i < effectiveN - 1 && <span className="ch2-factor-dot">×</span>}
            </React.Fragment>
          ))}
        </div>
      );
    }

    // frac mode
    const reps = Array.from({ length: effectiveN }, (_, i) => i);
    if (stage === 'law') {
      return (
        <div className="ch2-factor-stream">
          <div className="ch2-factor-group ch2-factor-group--collapsed">
            <MathFormula math={`\\frac{${powTex(baseA, effectiveN)}}{${powTex(baseB, effectiveN)}}`} />
          </div>
        </div>
      );
    }

    if (stage === 'group') {
      return (
        <div className="ch2-fraction-visual">
          <div className="ch2-factor-stream">
            {reps.map((i) => (
              <React.Fragment key={`fn-${i}`}>
                <span className="ch2-factor-chip ch2-factor-chip--blue">{baseA}</span>
                {i < effectiveN - 1 && <span className="ch2-factor-dot">·</span>}
              </React.Fragment>
            ))}
          </div>
          <div className="ch2-fraction-bar" />
          <div className="ch2-factor-stream">
            {reps.map((i) => (
              <React.Fragment key={`fd-${i}`}>
                <span className="ch2-factor-chip ch2-factor-chip--green">{baseB}</span>
                {i < effectiveN - 1 && <span className="ch2-factor-dot">·</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="ch2-factor-stream">
        {reps.map((i) => (
          <React.Fragment key={`fr-${i}`}>
            <div className="ch2-factor-group" style={{ flexDirection: 'column', gap: 4, padding: '6px 10px' }}>
              <span className="ch2-factor-chip ch2-factor-chip--blue" style={{ height: 28, minWidth: 28 }}>
                {baseA}
              </span>
              <span style={{ width: '100%', height: 2, background: 'rgba(255,255,255,0.35)' }} />
              <span className="ch2-factor-chip ch2-factor-chip--green" style={{ height: 28, minWidth: 28 }}>
                {baseB}
              </span>
            </div>
            {i < effectiveN - 1 && <span className="ch2-factor-dot">×</span>}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const visual = (
    <div className="ch2-stage">
      <div className="ch2-stage-card">
        <div className="ch2-stage-label">
          <span>Starting Expression</span>
          <strong>{mathSummary.formulaBadge}</strong>
        </div>
        <MathFormula math={mathSummary.exprLatex} display />
      </div>

      <div className="ch2-stage-card">
        <div className="ch2-stage-label">
          <span>
            {law === 'sign'
              ? 'Repeated Multiplication Comparison'
              : stage === 'expand'
                ? 'Step 1 · Repeated Multiplication'
                : stage === 'group'
                  ? 'Step 2 · Regroup & Cancel'
                  : 'Step 3 · Collapsed Power Form'}
          </span>
        </div>
        {renderFactorVisual()}
        <p className="ch2-step-caption" style={{ marginTop: 12 }}>
          {mathSummary.countNote}
        </p>
      </div>

      <div className="ch2-stage-card ch2-stage-card--highlight">
        <div className="ch2-stage-label">
          <span>Index Law Result</span>
          <strong>Verified</strong>
        </div>
        <MathFormula math={`${mathSummary.exprLatex} = ${mathSummary.lawStepLatex}`} display />
      </div>
    </div>
  );

  const readout = (
    <div className="apple-readout-grid">
      <div className="apple-readout-item">
        <div className="apple-readout-label">Active Law</div>
        <div className="apple-readout-val" style={{ fontSize: '0.98rem' }}>
          {mathSummary.formulaBadge}
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Simplified Value</div>
        <div className="apple-readout-val tabular-nums" style={{ fontSize: '1.05rem', color: '#2997ff' }}>
          <MathFormula math={mathSummary.resultLatex} />
        </div>
      </div>
      <div className="apple-readout-item">
        <div className="apple-readout-label">Key Rule</div>
        <div className="apple-readout-val" style={{ fontSize: '0.92rem', fontWeight: 500 }}>
          {law === 'prod' && 'Same base → add indices'}
          {law === 'quot' && 'Same base → subtract indices'}
          {law === 'pow' && 'Nested powers → multiply indices'}
          {law === 'ab' && 'Distribute index to every factor'}
          {law === 'frac' && 'Raise numerator & denominator'}
          {law === 'sign' && 'Brackets trap the minus sign'}
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 1 · §2.1"
      title="Index Law Visualizer & Stepper"
      subtitle="See WHY every index law works by expanding powers into individual factor chips, regrouping or cancelling matching bases, and collapsing to the law result — plus compare (-a)ⁿ against -aⁿ."
      theme="dark"
      controls={controls}
      visual={visual}
      readout={readout}
    />
  );
};
