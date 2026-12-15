import React from 'react';
import { Check, X, Compass, AlertCircle } from 'lucide-react';
import {
  TopicLayout,
  SectionBand,
  BentoGrid,
  BentoCard,
  FormulaCard,
  WorkedExampleCard,
  CommonTrapCard,
  PracticeQuiz,
  MathFormula,
  RichMathText,
} from '../../components';
import type { TopicSectionLink } from '../../components';
import { SimultaneousGrapherLab } from './SimultaneousGrapherLab';
import { MethodComparatorLab } from './MethodComparatorLab';
import {
  CH5_WORKED_EXAMPLES,
  CH5_COMMON_TRAPS,
  CH5_QUIZ_QUESTIONS,
} from './ch5Data';
import './ch5.css';

const SECTIONS: TopicSectionLink[] = [
  { id: 'foundations', label: '§5.1 Graphs' },
  { id: 'graphical', label: '§5.2 Graphical' },
  { id: 'grapher-lab', label: 'Line Grapher' },
  { id: 'algebraic', label: '§5.3 Algebraic' },
  { id: 'solver-lab', label: 'Method Studio' },
  { id: 'examples', label: 'Examples' },
  { id: 'traps', label: 'Traps' },
];

const LINEAR_CHECK_ITEMS = [
  {
    latex: 'x - 4y = 7',
    isLinear: true,
    reason: 'Two unknowns (x, y), highest degree 1',
  },
  {
    latex: 'y = 2x',
    isLinear: true,
    reason: 'Two unknowns, each term has degree 1',
  },
  {
    latex: 'x^2 + y = 5',
    isLinear: false,
    reason: 'x² has degree 2 (curved parabola)',
  },
  {
    latex: 'xy = 6',
    isLinear: false,
    reason: 'Product xy has degree 1 + 1 = 2',
  },
];

/** Mini SVG diagram illustrating y = 5 - x with 3 plotted points (WS 5A-3) */
const LinearGraphMiniSvg: React.FC = () => (
  <div className="ch5-mini-figure">
    <svg
      viewBox="0 0 260 190"
      width="100%"
      role="img"
      aria-label="Graph of y = 5 - x with points (0, 5), (1, 4), and (2, 3)"
    >
      {/* Grid */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 36 + i * 36;
        const y = 160 - i * 26;
        return (
          <g key={i}>
            <line x1={x} y1={22} x2={x} y2={160} stroke="rgba(0,0,0,0.06)" strokeWidth={1} />
            <line x1={36} y1={y} x2={224} y2={y} stroke="rgba(0,0,0,0.06)" strokeWidth={1} />
          </g>
        );
      })}
      {/* Axes */}
      <line x1={28} y1={160} x2={234} y2={160} stroke="#1d1d1f" strokeWidth={1.6} />
      <line x1={36} y1={168} x2={36} y2={14} stroke="#1d1d1f" strokeWidth={1.6} />
      <polygon points="236,160 229,156 229,164" fill="#1d1d1f" />
      <polygon points="36,12 32,19 40,19" fill="#1d1d1f" />
      <text x={241} y={164} fontSize="11" fontStyle="italic" fontWeight="600" fill="#1d1d1f">
        x
      </text>
      <text x={32} y={10} fontSize="11" fontStyle="italic" fontWeight="600" fill="#1d1d1f">
        y
      </text>
      <text x={26} y={173} fontSize="10" fill="#6e6e73">
        0
      </text>
      {[1, 2, 3, 4, 5].map((n) => (
        <g key={`t-${n}`}>
          <text x={36 + n * 36} y={174} textAnchor="middle" fontSize="10" fill="#6e6e73">
            {n}
          </text>
          <text x={28} y={160 - n * 26 + 3} textAnchor="end" fontSize="10" fill="#6e6e73">
            {n}
          </text>
        </g>
      ))}
      {/* Straight line y = 5 - x from (0,5) -> (5,0) */}
      <line
        x1={36}
        y1={30}
        x2={216}
        y2={160}
        stroke="#c94a00"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      {/* 3 plotted points: (0,5), (1,4), (2,3) */}
      {[
        { x: 0, y: 5, lx: 46, ly: 29 },
        { x: 1, y: 4, lx: 82, ly: 53 },
        { x: 2, y: 3, lx: 118, ly: 79 },
      ].map((pt, i) => (
        <g key={i}>
          <circle
            cx={36 + pt.x * 36}
            cy={160 - pt.y * 26}
            r={4.2}
            fill="#ffffff"
            stroke="#c94a00"
            strokeWidth={2.2}
          />
          <text x={pt.lx} y={pt.ly} fontSize="10.5" fontWeight="600" fill="#1d1d1f">
            ({pt.x}, {pt.y})
          </text>
        </g>
      ))}
      <text x={156} y={120} fontSize="11.5" fontWeight="700" fill="#c94a00">
        y = 5 − x
      </text>
    </svg>
  </div>
);

/** Bespoke mini SVGs for the 3 special cases in §5.3C */
const CaseMiniSvg: React.FC<{ kind: 'unique' | 'none' | 'infinite' }> = ({ kind }) => (
  <div className="ch5-case-svg-wrap">
    <svg
      viewBox="0 0 220 132"
      width="100%"
      role="img"
      aria-label={
        kind === 'unique'
          ? 'Two intersecting lines meeting at one point'
          : kind === 'none'
            ? 'Two parallel lines that never intersect'
            : 'Two coincident overlapping lines'
      }
    >
      {/* Subtle axes */}
      <line x1={18} y1={96} x2={204} y2={96} stroke="rgba(255,255,255,0.22)" strokeWidth={1.2} />
      <line x1={48} y1={14} x2={48} y2={118} stroke="rgba(255,255,255,0.22)" strokeWidth={1.2} />

      {kind === 'unique' && (
        <>
          <line x1={26} y1={108} x2={192} y2={24} stroke="#ff9f0a" strokeWidth={2.8} strokeLinecap="round" />
          <line x1={32} y1={24} x2={190} y2={112} stroke="#64d2ff" strokeWidth={2.8} strokeLinecap="round" />
          <circle cx={112} cy={65} r={8.5} fill="rgba(48,209,88,0.28)" />
          <circle cx={112} cy={65} r={4.6} fill="#30d158" stroke="#ffffff" strokeWidth={1.6} />
          <text x={123} y={62} fontSize="10.5" fontWeight="700" fill="#30d158">
            1 intersection
          </text>
        </>
      )}

      {kind === 'none' && (
        <>
          <line x1={24} y1={84} x2={186} y2={20} stroke="#ff9f0a" strokeWidth={2.8} strokeLinecap="round" />
          <line x1={34} y1={116} x2={196} y2={52} stroke="#64d2ff" strokeWidth={2.8} strokeLinecap="round" />
          <text x={110} y={120} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ff6961">
            Parallel · never meet
          </text>
        </>
      )}

      {kind === 'infinite' && (
        <>
          <line x1={26} y1={104} x2={194} y2={24} stroke="rgba(255,159,10,0.35)" strokeWidth={7} strokeLinecap="round" />
          <line x1={26} y1={104} x2={194} y2={24} stroke="#ff9f0a" strokeWidth={3} strokeLinecap="round" />
          <line
            x1={26}
            y1={104}
            x2={194}
            y2={24}
            stroke="#64d2ff"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray="9 7"
          />
          <text x={112} y={120} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64d2ff">
            Coincident · identical line
          </text>
        </>
      )}
    </svg>
  </div>
);

export const Ch5Page: React.FC = () => {
  return (
    <TopicLayout
      chapterId="ch5"
      eyebrow="Chapter 5 · Book 2A"
      title="Linear Equations in Two Unknowns"
      subtitle="Turn equations into crisp straight lines, read intersections on the Cartesian plane, and solve simultaneous systems with pinpoint algebraic precision."
      heroFormula={'\\begin{cases} a_1 x + b_1 y = c_1 \\\\ a_2 x + b_2 y = c_2 \\end{cases}'}
      heroNote="Every linear equation traces a straight line — two lines reveal instantly whether a system has a unique solution, no solution, or infinitely many."
      sections={SECTIONS}
      quizSectionId="quiz"
    >
      {/* ================================================================
          BAND 1: §5.1A & §5.1B — Linear Equations & Graphs
         ================================================================ */}
      <SectionBand
        id="foundations"
        variant="white"
        eyebrow="§5.1A & §5.1B · Foundations"
        title="One equation, infinitely many ordered pairs — one straight line."
        subtitle="A linear equation in two unknowns links x and y in a straight-line relationship. Every point sitting on the line is a valid solution."
      >
        <div className="ch5-stack">
          <BentoGrid cols={2}>
            <BentoCard variant="tinted">
              <span className="formula-badge" style={{ marginBottom: 12 }}>
                §5.1A · Definition & Solutions
              </span>
              <h3 className="ch5-card-title">What makes an equation linear in two unknowns?</h3>
              <p className="ch5-card-lead">
                <RichMathText text="An equation is a **linear equation in two unknowns** if it contains exactly two unknowns (such as $x$ and $y$) and the **highest degree of every term is $1$**. Because $y$ adjusts freely for every value of $x$, a single equation has **infinitely many solutions**, written as a table or ordered pairs $(x, y)$." />
              </p>

              <div className="ch5-check-list">
                {LINEAR_CHECK_ITEMS.map((item, idx) => (
                  <div key={idx} className="ch5-check-row">
                    <div>
                      <MathFormula math={item.latex} />
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {item.reason}
                      </div>
                    </div>
                    <span
                      className={`ch5-badge ${item.isLinear ? 'ch5-badge--yes' : 'ch5-badge--no'}`}
                    >
                      {item.isLinear ? <Check size={12} /> : <X size={12} />}
                      {item.isLinear ? 'Linear' : 'Not Linear'}
                    </span>
                  </div>
                ))}
              </div>
            </BentoCard>

            <BentoCard variant="light">
              <span className="formula-badge" style={{ marginBottom: 12 }}>
                §5.1B · Plotting Straight Lines
              </span>
              <h3 className="ch5-card-title">How to draw the graph in 4 clean steps</h3>
              <ol className="ch5-step-list" style={{ marginBottom: 16 }}>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">1</span>
                  <span>
                    <RichMathText text="Build a **3-point table of values** (the 3rd point acts as a built-in accuracy check)." />
                  </span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">2</span>
                  <span>
                    <RichMathText text="Choose suitable uniform scales on the $x$- and $y$-axes." />
                  </span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">3</span>
                  <span>
                    <RichMathText text="Plot the ordered pairs $(x, y)$ and join them with a single **straight line**." />
                  </span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">4</span>
                  <span>Label the line clearly with its equation.</span>
                </li>
              </ol>

              <LinearGraphMiniSvg />
            </BentoCard>
          </BentoGrid>

          <BentoGrid cols={3}>
            <FormulaCard
              badge="§5.1B · Equivalence"
              title="Point-on-Graph Test"
              formula={'(m, n) \\text{ lies on graph} \\iff \\text{L.H.S.} = \\text{R.H.S.}'}
              explanation={'Substitute $x = m$ and $y = n$ into the equation. If both sides match, the point sits on the line; if $\\text{L.H.S.} \\neq \\text{R.H.S.}$, it lies off the line.'}
              example={'Test $A(-7, 4)$ in $x + 3y = 5$: $-7 + 3(4) = 5 \\Rightarrow$ lies on the graph.'}
              variant="tinted"
            />
            <FormulaCard
              badge="§5.1B · Intercepts"
              title="x-Intercept & y-Intercept"
              formula={'\\text{x-axis: } y = 0 \\qquad | \\qquad \\text{y-axis: } x = 0'}
              explanation={'Every point on the $x$-axis has $y = 0$, and every point on the $y$-axis has $x = 0$. Plug in zero to read either intercept instantly.'}
              example={'For $3x + 2y = 6$: $x$-intercept is $(2, 0)$ and $y$-intercept is $(0, 3)$.'}
              variant="tinted"
            />
            <FormulaCard
              badge="§5.1B · Special Lines"
              title="Horizontal & Vertical Lines"
              formula={'y = c \\;(\\text{horizontal}) \\qquad x = c \\;(\\text{vertical})'}
              explanation={'In $y = 2$, $y$ stays $2$ for every $x$ (parallel to the $x$-axis). In $x = -3$, $x$ stays $-3$ for every $y$ (parallel to the $y$-axis).'}
              example={'WS 5A-6: $y = 2$ and $x = -3$ cross perpendicularly at $(-3, 2)$.'}
              variant="tinted"
            />
          </BentoGrid>
        </div>
      </SectionBand>

      {/* ================================================================
          BAND 2: §5.2 — Graphical Method
         ================================================================ */}
      <SectionBand
        id="graphical"
        variant="gray"
        eyebrow="§5.2 · Graphical Method"
        title="Where two lines cross, both equations agree."
        subtitle="Plot both equations on the same rectangular coordinate plane. The point of intersection belongs to both lines at once — making its coordinates the simultaneous solution."
      >
        <BentoGrid cols={2}>
          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Compass size={20} color="var(--chapter-accent)" />
              <span className="ch5-badge ch5-badge--accent">Core Idea</span>
            </div>
            <h3 className="ch5-card-title">Reading the intersection point</h3>
            <p className="ch5-card-lead">
              <RichMathText text="A pair of linear equations written with a curly brace is called a **system of simultaneous linear equations in two unknowns**:" />
            </p>
            <div className="ch5-case-formula">
              <MathFormula math={'\\begin{cases} y = x + 1 \\\\ y = 1 - x \\end{cases} \\quad \\Longrightarrow \\quad \\text{intersect at } (0, 1)'} />
            </div>
            <p className="formula-explanation">
              <RichMathText text="Because $(0, 1)$ lies on **both** lines, substituting $x = 0, y = 1$ satisfies $y = x + 1$ ($1 = 0 + 1$) AND $y = 1 - x$ ($1 = 1 - 0$). Therefore the simultaneous solution is **$x = 0, y = 1$**." />
            </p>
          </BentoCard>

          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <AlertCircle size={20} color="#b25000" />
              <span className="ch5-badge ch5-badge--accent">Exam Awareness · WS 5A-10</span>
            </div>
            <h3 className="ch5-card-title">Why graphical solutions can be approximate</h3>
            <p className="ch5-card-lead">
              <RichMathText text="When two lines cross **between grid intersections** — as in WS 5A-10 Example 3 — reading by eye only gives an approximate decimal:" />
            </p>
            <div className="ch5-case-formula">
              <MathFormula math={'\\begin{cases} x = 7 - 3y \\\\ 3x + y = -4 \\end{cases} \\implies x \\approx -2.4,\\; y \\approx 3.1'} />
            </div>
            <div className="apple-callout">
              <RichMathText text={'The **exact** algebraic answer is $x = -\\dfrac{19}{8} = -2.375$ and $y = \\dfrac{25}{8} = 3.125$. That limitation is exactly why we learn **Substitution** and **Elimination** in §5.3!'} />
            </div>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* ================================================================
          BAND 3: DARK SHOWCASE — Interactive Lab 1 (Simultaneous Grapher)
         ================================================================ */}
      <SectionBand
        id="grapher-lab"
        variant="dark"
        eyebrow="Interactive Studio · See It Live"
        title="Explore two lines on the Cartesian plane."
        subtitle="Adjust any coefficient with real-time sliders or jump straight to classic worksheet presets to watch unique, parallel, and coincident systems come alive."
      >
        <SimultaneousGrapherLab />
      </SectionBand>

      {/* ================================================================
          BAND 4: §5.3A & §5.3B — Algebraic Methods
         ================================================================ */}
      <SectionBand
        id="algebraic"
        variant="white"
        eyebrow="§5.3A & §5.3B · Exact Algebraic Methods"
        title="Two exact ways to eliminate an unknown."
        subtitle="Both Substitution and Elimination reduce a two-unknown system to a single-unknown equation you already know how to solve — always yielding exact integer or fraction answers."
      >
        <div className="ch5-stack">
          <BentoGrid cols={2}>
            <BentoCard variant="tinted">
              <span className="formula-badge" style={{ marginBottom: 12 }}>
                §5.3A · Method of Substitution
              </span>
              <h3 className="ch5-card-title">Isolate, swap into the other equation, solve</h3>
              <ol className="ch5-step-list" style={{ marginBottom: 16 }}>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">1</span>
                  <span>
                    <RichMathText text="Make $x$ or $y$ the subject of one equation — call it **(3)**. Pick a variable with coefficient **$1$ or $-1$** to avoid fractions!" />
                  </span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">2</span>
                  <span>
                    <RichMathText text="Substitute **(3)** into the **other** equation (never back into the same equation!)." />
                  </span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">3</span>
                  <span>Solve the resulting linear equation in one unknown.</span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">4</span>
                  <span>
                    <RichMathText text="Substitute that value back into **(3)** to find the second unknown, then verify both originals." />
                  </span>
                </li>
              </ol>

              <div className="apple-callout">
                <RichMathText text={'**Chained Form ($A = B = C$, WS 5C-3):** Rewrite $A = B = C$ as $\\begin{cases} A = C \\\\ B = C \\end{cases}$ first (especially handy when $C = 0$!), then apply substitution normally.'} />
              </div>
            </BentoCard>

            <BentoCard variant="tinted">
              <span className="formula-badge" style={{ marginBottom: 12 }}>
                §5.3B · Method of Elimination
              </span>
              <h3 className="ch5-card-title">Match coefficients, then add or subtract</h3>
              <ol className="ch5-step-list" style={{ marginBottom: 16 }}>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">1</span>
                  <span>
                    <RichMathText text="Line up like terms ($ax + by = c$). Multiply one or both equations so the coefficients of $x$ (or $y$) match in magnitude — pick the pair with the **smaller L.C.M.**" />
                  </span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">2</span>
                  <span>
                    <RichMathText text={'**Same sign $\\implies$ Subtract** the equations. **Opposite signs $\\implies$ Add** the equations.'} />
                  </span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">3</span>
                  <span>Solve the clean single-unknown equation obtained.</span>
                </li>
                <li className="ch5-step-item">
                  <span className="ch5-step-num">4</span>
                  <span>Substitute back into an original equation to find the remaining unknown.</span>
                </li>
              </ol>

              <div className="apple-callout">
                <RichMathText text={'**Golden Sign Rule:** Same signs ($+4x$ and $+4x$) $\\rightarrow$ **Subtract**; Opposite signs ($-4y$ and $+4y$) $\\rightarrow$ **Add**. Always watch double negatives like $5y - (-3y) = 8y$!'} />
              </div>
            </BentoCard>
          </BentoGrid>
        </div>
      </SectionBand>

      {/* ================================================================
          BAND 5: DARK SHOWCASE — Interactive Lab 2 (Method Studio)
         ================================================================ */}
      <SectionBand
        id="solver-lab"
        variant="dark"
        eyebrow="Interactive Studio · Side-by-Side Comparison"
        title="Substitution vs. Elimination, step by step."
        subtitle="Compare both methods on the exact same worksheet problems to build instant instinct for which route stays clean and fraction-free."
      >
        <MethodComparatorLab />
      </SectionBand>

      {/* ================================================================
          BAND 6: §5.3C — Special Cases
         ================================================================ */}
      <SectionBand
        id="special-cases"
        variant="gray"
        eyebrow="§5.3C · Special Cases"
        title="Three possible geometries. Three algebraic signatures."
        subtitle="Every pair of straight lines on a plane falls into one of exactly three outcomes — and algebra announces which case you have automatically."
      >
        <BentoGrid cols={3}>
          <BentoCard variant="light">
            <span className="ch5-badge ch5-badge--yes">Case 1 · Standard</span>
            <h3 className="ch5-card-title" style={{ marginTop: 10 }}>
              Unique Solution
            </h3>
            <CaseMiniSvg kind="unique" />
            <div className="ch5-case-formula">
              <MathFormula math={'\\frac{a_1}{a_2} \\neq \\frac{b_1}{b_2}'} />
            </div>
            <p className="formula-explanation">
              <RichMathText text={'**Geometry:** Two lines with **different slopes** cross at exactly one point.\n**Algebra:** Solves cleanly to one exact pair $(x_0, y_0)$.'} />
            </p>
          </BentoCard>

          <BentoCard variant="light">
            <span className="ch5-badge ch5-badge--no">Case 2 · Contradiction</span>
            <h3 className="ch5-card-title" style={{ marginTop: 10 }}>
              No Solutions
            </h3>
            <CaseMiniSvg kind="none" />
            <div className="ch5-case-formula">
              <MathFormula math={'\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2}'} />
            </div>
            <p className="formula-explanation">
              <RichMathText text={'**Geometry:** **Parallel lines** (same slope, different $y$-intercepts) never meet.\n**Algebra:** Both unknowns vanish into a **false statement** like $0 = 1$ or $4 = 5$ (WS 5C-10 Ex 4).'} />
            </p>
          </BentoCard>

          <BentoCard variant="light">
            <span className="ch5-badge ch5-badge--accent">Case 3 · Identity</span>
            <h3 className="ch5-card-title" style={{ marginTop: 10 }}>
              Infinitely Many Solutions
            </h3>
            <CaseMiniSvg kind="infinite" />
            <div className="ch5-case-formula">
              <MathFormula math={'\\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2}'} />
            </div>
            <p className="formula-explanation">
              <RichMathText text={'**Geometry:** **Coincident lines** — one equation is a scalar multiple of the other.\n**Algebra:** Simplifies to an **identity** like $0 = 0$ (always true; WS 5C-11 Ex 5).'} />
            </p>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* ================================================================
          BAND 7: Worked Examples + Paired Instant Drills
         ================================================================ */}
      <SectionBand
        id="examples"
        variant="white"
        eyebrow="Oxford Book 2A Walkthroughs"
        title="Worked Examples & Instant Drills."
        subtitle="Reveal each solution one step at a time, then flip to the paired Instant Drill from the Chapter 5 worksheets to test yourself right away."
      >
        <div>
          {CH5_WORKED_EXAMPLES.map((ex) => (
            <WorkedExampleCard key={ex.number} {...ex} />
          ))}
        </div>
      </SectionBand>

      {/* ================================================================
          BAND 8: Common Traps
         ================================================================ */}
      <SectionBand
        id="traps"
        variant="gray"
        eyebrow="Spot & Avoid Mistakes"
        title="Four traps that cost easy exam marks."
        subtitle="Every one of these errors shows up repeatedly in S2 unit tests. Learn the quick check that eliminates each trap permanently."
      >
        <BentoGrid cols={2}>
          {CH5_COMMON_TRAPS.map((trap, idx) => (
            <CommonTrapCard key={idx} {...trap} />
          ))}
        </BentoGrid>
      </SectionBand>

      {/* ================================================================
          BAND 9: Practice Quiz
         ================================================================ */}
      <SectionBand
        id="quiz"
        variant="white"
        eyebrow="Mastery Check · 7 Verified Questions"
        title="Put Chapter 5 to the test."
        subtitle="Covers linear definitions, intercepts, graphical scaling, substitution, elimination, special cases, and age word problems. Score 70% or higher to earn your Chapter 5 mastery badge."
        align="center"
      >
        <PracticeQuiz
          chapterId="ch5"
          title="Chapter 5 Practice Quiz"
          questions={CH5_QUIZ_QUESTIONS}
        />
      </SectionBand>
    </TopicLayout>
  );
};

export default Ch5Page;
