import React from 'react';
import {
  CheckCircle2,
  Compass,
  Equal,
  KeyRound,
  Layers,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  BentoCard,
  BentoGrid,
  CommonTrapCard,
  FormulaCard,
  MathFormula,
  PracticeQuiz,
  RichMathText,
  SectionBand,
  TopicLayout,
  WorkedExampleCard,
} from '../../components';
import {
  COMMON_TRAPS,
  CORE_IDENTITIES,
  QUIZ_QUESTIONS,
  WORKED_EXAMPLES,
} from './ch3Data';
import { GeometricIdentityLab } from './GeometricIdentityLab';
import { IdentityTesterLab } from './IdentityTesterLab';

const CH3_SECTIONS = [
  { id: 'meaning', label: '§3.1A Meaning & Tests' },
  { id: 'constants', label: '§3.1B Constants' },
  { id: 'identities', label: '§3.2–3.3 Identities' },
  { id: 'labs', label: 'Interactive Labs' },
  { id: 'examples', label: 'Worked Examples' },
  { id: 'traps', label: 'Common Traps' },
  { id: 'quiz', label: 'Practice Quiz' },
];

const Ch3Page: React.FC = () => {
  return (
    <TopicLayout
      chapterId="ch3"
      eyebrow="Chapter 3 · Book 2A"
      title="Identities"
      subtitle="Distinguish identities from ordinary equations, uncover unknown constants by comparing like terms, and master the three special algebraic expansions — both geometrically and mentally."
      heroFormula="(a + b)^2 \equiv a^2 + 2ab + b^2"
      heroNote="An identity holds for every value of its variables — denoted by the triple-bar symbol ≡"
      sections={CH3_SECTIONS}
      quizSectionId="quiz"
    >
      {/* ================================================================
          §3.1A — Meaning of Identities & Tests for Identities
         ================================================================ */}
      <SectionBand
        id="meaning"
        variant="gray"
        eyebrow="§3.1A · Foundations"
        title="Equation vs. Identity"
        subtitle="Does every equation have only one solution? Compare an equation that opens with a single key against an identity that opens for every number."
      >
        <BentoGrid cols={2}>
          <BentoCard variant="light">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 11,
                    background: 'var(--chapter-accent-soft)',
                    color: 'var(--chapter-accent)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <KeyRound size={18} />
                </span>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--chapter-accent)' }}>
                    Core Distinction
                  </div>
                  <h3 className="formula-title">Ordinary Equation (=) vs. Identity (≡)</h3>
                </div>
              </div>

              <div className="apple-table-wrap">
                <table className="apple-table">
                  <thead>
                    <tr>
                      <th>Feature</th>
                      <th>Equation (=)</th>
                      <th>Identity (≡)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>WS 3.1A Example</strong></td>
                      <td>
                        <MathFormula math="2x + 1 = x + 2" />
                      </td>
                      <td>
                        <MathFormula math="3x + 6 \equiv 3(x + 2)" />
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Valid Values</strong></td>
                      <td>Only specific value(s) (<MathFormula math="x = 1" />)</td>
                      <td><strong>ANY</strong> real value of <MathFormula math="x" /></td>
                    </tr>
                    <tr>
                      <td><strong>Simplified Sides</strong></td>
                      <td><MathFormula math="\text{L.H.S.} \neq \text{R.H.S.}" /></td>
                      <td><MathFormula math="\text{L.H.S.} = \text{R.H.S.}" /> (exact match)</td>
                    </tr>
                    <tr>
                      <td><strong>Symbol</strong></td>
                      <td>Standard <MathFormula math="=" /></td>
                      <td>Identity <MathFormula math="\equiv" /></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="formula-explanation" style={{ marginTop: 'auto' }}>
                <RichMathText text="If **any** value of the variable satisfies an equation, both sides are algebraically identical after expansion and simplification — we replace $=$ with $\equiv$." />
              </p>
            </div>
          </BentoCard>

          <BentoCard variant="light">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 11,
                    background: 'var(--chapter-accent-soft)',
                    color: 'var(--chapter-accent)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Equal size={18} />
                </span>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--chapter-accent)' }}>
                    Official Oxford Proof Format
                  </div>
                  <h3 className="formula-title">How to Prove vs. How to Disprove</h3>
                </div>
              </div>

              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: 'var(--apple-green-soft)',
                  border: '1px solid rgba(29, 131, 72, 0.2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--apple-green)' }}>
                  <CheckCircle2 size={15} />
                  <span>To PROVE an Identity (Algebra ONLY)</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                  <RichMathText text="1. Expand and simplify **L.H.S.** and **R.H.S.** independently (never move terms across the $=$ sign)." />
                </p>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                  <RichMathText text="2. Show $\because \text{L.H.S.} = \text{R.H.S.}$, then conclude with $\therefore \text{L.H.S.} \equiv \text{R.H.S.}$" />
                </p>
              </div>

              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: 'var(--apple-red-soft)',
                  border: '1px solid rgba(215, 0, 21, 0.18)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--apple-red)' }}>
                  <XCircle size={15} />
                  <span>To DISPROVE an Identity (2 Valid Methods)</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                  <RichMathText text="**Method 1:** Simplify L.H.S. and R.H.S. separately and show they have different terms." />
                </p>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                  <RichMathText text="**Method 2 (Counterexample):** Substitute **one** number (e.g. $x = 0$ or $x = 1$) to get $\text{L.H.S.} \neq \text{R.H.S.}$" />
                </p>
              </div>
            </div>
          </BentoCard>
        </BentoGrid>

        <div className="apple-callout" style={{ marginTop: 20 }}>
          <strong>Golden Rule of Testing:</strong>{' '}
          <RichMathText text="Testing numbers can **disprove** an identity in one shot, but can **never prove** one — even if $x = 0$ or $x = 1$ matches, you still need algebraic simplification to prove it holds for every real number!" />
        </div>
      </SectionBand>

      {/* ================================================================
          §3.1B — Finding Unknown Constants in an Identity
         ================================================================ */}
      <SectionBand
        id="constants"
        variant="white"
        eyebrow="§3.1B · Unknown Constants"
        title="Finding Unknown Constants"
        subtitle="When an equation is already given as an identity (≡), two powerful methods unlock hidden constants like A, B, P, and Q."
      >
        <BentoGrid cols={2}>
          <BentoCard variant="tinted">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
              <span className="formula-badge" style={{ alignSelf: 'flex-start' }}>
                Method 1 · Universal &amp; Systematic
              </span>
              <h3 className="formula-title">Comparing Coefficients of Like Terms</h3>
              <p className="formula-explanation">
                <RichMathText text="Expand both sides into standard polynomial form ($x^2$, $x$, constant). Since the two expressions are identical, matching powers of $x$ MUST have identical coefficients." />
              </p>

              <div
                style={{
                  padding: '16px',
                  borderRadius: 16,
                  background: 'var(--bg-white)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-tertiary)' }}>
                  WS 3.1B Example 4
                </div>
                <MathFormula math="(x + 3)(x - 6) \equiv x^2 + Px + Q" display />
                <MathFormula math="\text{L.H.S.} = x^2 - 6x + 3x - 18 = x^2 \color{#5856d6}{- 3}x \color{#1d8348}{- 18}" display />
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 10,
                    marginTop: 4,
                  }}
                >
                  <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--chapter-accent-soft)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--chapter-accent)', textTransform: 'uppercase' }}>
                      Compare x-terms
                    </div>
                    <MathFormula math="P = -3" />
                  </div>
                  <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--apple-green-soft)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--apple-green)', textTransform: 'uppercase' }}>
                      Compare constants
                    </div>
                    <MathFormula math="Q = -18" />
                  </div>
                </div>
              </div>
            </div>
          </BentoCard>

          <BentoCard variant="tinted">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
              <span className="formula-badge" style={{ alignSelf: 'flex-start' }}>
                Method 2 · Strategic Shortcut
              </span>
              <h3 className="formula-title">Strategic Substitution</h3>
              <p className="formula-explanation">
                <RichMathText text="Because an identity is true for **every** value of $x$, plug in clever numbers — especially $x = 0$ (which eliminates $x$-terms) or roots that turn a bracket into $0$!" />
              </p>

              <div
                style={{
                  padding: '16px',
                  borderRadius: 16,
                  background: 'var(--bg-white)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-tertiary)' }}>
                  Same Identity · Zero Expansion Needed
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--bg-gray)', fontSize: '0.92rem' }}>
                  <RichMathText text="**Put $x = 0$** (kills $x^2$ and $Px$):" />
                  <MathFormula math="(0 + 3)(0 - 6) = 0^2 + P(0) + Q \implies Q = -18" display />
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--bg-gray)', fontSize: '0.92rem' }}>
                  <RichMathText text="**Put $x = 6$** (zeros out $(x - 6)$):" />
                  <MathFormula math="(6 + 3)(6 - 6) = 6^2 + 6P - 18 \implies 0 = 18 + 6P \implies P = -3" display />
                </div>
              </div>
            </div>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* ================================================================
          §3.2 & §3.3 — The Three Special Identities
         ================================================================ */}
      <SectionBand
        id="identities"
        variant="gray"
        eyebrow="§3.2 & §3.3 · Core Toolkit"
        title="The Three Special Identities"
        subtitle="Memorize these three patterns cleanly — they power fast algebraic expansion, multi-term grouping, and lightning-quick mental arithmetic."
      >
        <BentoGrid cols={3}>
          {CORE_IDENTITIES.map((item) => (
            <FormulaCard
              key={item.id}
              badge={item.badge}
              title={item.title}
              formula={item.formula}
              explanation={item.explanation}
              example={item.example}
              variant="light"
            />
          ))}
        </BentoGrid>

        <div style={{ marginTop: 24 }}>
          <BentoGrid cols={2}>
            <BentoCard variant="light">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      background: 'var(--chapter-accent-soft)',
                      color: 'var(--chapter-accent)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Compass size={17} />
                  </span>
                  <h3 className="formula-title">Spotting Hidden Signs &amp; Multi-Term Forms</h3>
                </div>

                <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  <li>
                    <RichMathText text="**Hidden Difference of Squares:** In $(-x + y)(-x - y)$ or $(-a - 2b)(a - 2b)$, put the **same-sign** term first: $(-2b - a)(-2b + a) = (-2b)^2 - a^2 = 4b^2 - a^2$." />
                  </li>
                  <li>
                    <RichMathText text="**Both Terms Negative:** $(-m - 8)^2 = [-(m + 8)]^2 = (m + 8)^2 = m^2 + 16m + 64$ — the middle term is **positive**!" />
                  </li>
                  <li>
                    <RichMathText text="**Negative First Term:** $(-7 + h)^2 = (h - 7)^2 = 49 - 14h + h^2$ — reorder or treat $a = -7, b = h$." />
                  </li>
                  <li>
                    <RichMathText text="**Three-Term Grouping:** $(p + q + 2r)(p - q + 2r) = [(p + 2r) + q][(p + 2r) - q] = (p + 2r)^2 - q^2$." />
                  </li>
                </ul>
              </div>
            </BentoCard>

            <BentoCard variant="light">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      background: 'var(--chapter-accent-soft)',
                      color: 'var(--chapter-accent)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Zap size={17} />
                  </span>
                  <h3 className="formula-title">Mental Arithmetic Shortcuts</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--bg-gray)', fontSize: '0.9rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--chapter-accent)', marginBottom: 4 }}>
                      Symmetric Product → a² − b²
                    </div>
                    <RichMathText text="$103 \times 97 = (100 + 3)(100 - 3) = 100^2 - 3^2 = 10\,000 - 9 = 9\,991$" />
                  </div>
                  <div style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--bg-gray)', fontSize: '0.9rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--chapter-accent)', marginBottom: 4 }}>
                      Near-Round Square (Sum) → (a + b)²
                    </div>
                    <RichMathText text="$102^2 = (100 + 2)^2 = 10\,000 + 400 + 4 = 10\,404$" />
                  </div>
                  <div style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--bg-gray)', fontSize: '0.9rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--chapter-accent)', marginBottom: 4 }}>
                      Near-Round Square (Difference) → (a − b)²
                    </div>
                    <RichMathText text="$99^2 = (100 - 1)^2 = 10\,000 - 200 + 1 = 9\,801$" />
                  </div>
                  <div style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--bg-gray)', fontSize: '0.9rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--chapter-accent)', marginBottom: 4 }}>
                      Decimals Work Too! (WS Test Yourself Q12)
                    </div>
                    <RichMathText text="$9.2^2 = (9 + 0.2)^2 = 81 + 3.6 + 0.04 = 84.64$" />
                  </div>
                </div>
              </div>
            </BentoCard>
          </BentoGrid>
        </div>
      </SectionBand>

      {/* ================================================================
          INTERACTIVE LABS — Dark Apple Showcase Band
         ================================================================ */}
      <SectionBand
        id="labs"
        variant="dark"
        eyebrow="Interactive Visual Labs"
        title="See why every identity holds."
        subtitle="Drag dimensions to inspect exact geometric areas behind the three special identities, then stress-test real worksheet equations across values of x."
      >
        <GeometricIdentityLab />
        <IdentityTesterLab />
      </SectionBand>

      {/* ================================================================
          WORKED EXAMPLES + PAIRED INSTANT DRILLS
         ================================================================ */}
      <SectionBand
        id="examples"
        variant="white"
        eyebrow="Oxford WS · Step-by-Step"
        title="Worked Examples & Instant Drills"
        subtitle="Reveal each solution one line at a time, then switch to the paired Instant Drill to lock in every Chapter 3 technique."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {WORKED_EXAMPLES.map((example) => (
            <WorkedExampleCard key={example.number} {...example} />
          ))}
        </div>
      </SectionBand>

      {/* ================================================================
          COMMON TRAPS
         ================================================================ */}
      <SectionBand
        id="traps"
        variant="gray"
        eyebrow="Watch Out"
        title="Four Classic Chapter 3 Traps"
        subtitle="Almost every lost mark on an Identities test comes from one of these four mistakes. Spot them before they happen."
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {COMMON_TRAPS.map((trap) => (
            <CommonTrapCard key={trap.title} {...trap} />
          ))}
        </div>

        <div
          style={{
            marginTop: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '16px 20px',
            borderRadius: 18,
            background: 'var(--bg-white)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
            fontSize: '0.92rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: 11,
              background: 'var(--chapter-accent-soft)',
              color: 'var(--chapter-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Layers size={18} />
          </span>
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Exam Sanity Check:</strong>{' '}
            <RichMathText text="Finished expanding a tricky identity? Plug $x = 1$ (or $a = 2, b = 1$) into both your original expression and your expanded answer — if the numbers disagree, catch the sign error immediately!" />
          </div>
        </div>
      </SectionBand>

      {/* ================================================================
          PRACTICE QUIZ
         ================================================================ */}
      <SectionBand
        id="quiz"
        variant="white"
        eyebrow="Mastery Check"
        title="Chapter 3 Practice Quiz"
        subtitle="7 exam-style questions spanning §3.1A, §3.1B, §3.2, and §3.3. Score 70% or higher to earn your Identities mastery badge."
        align="center"
      >
        <PracticeQuiz
          chapterId="ch3"
          title="Chapter 3 · Identities Mastery Quiz"
          questions={QUIZ_QUESTIONS}
        />

        <div
          style={{
            marginTop: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontSize: '0.84rem',
            color: 'var(--text-tertiary)',
          }}
        >
          <Sparkles size={15} color="var(--chapter-accent)" />
          <span>Your best score is automatically saved to your Overview dashboard.</span>
        </div>
      </SectionBand>
    </TopicLayout>
  );
};

export default Ch3Page;
