import React from 'react';
import {
  TopicLayout,
  SectionBand,
  BentoGrid,
  BentoCard,
  FormulaCard,
  MathFormula,
  RichMathText,
  WorkedExampleCard,
  CommonTrapCard,
  PracticeQuiz,
} from '../../components';
import { IndexLawLab } from './IndexLawLab';
import { PolynomialStudioLab } from './PolynomialStudioLab';
import {
  INDEX_LAWS,
  CH2_WORKED_EXAMPLES,
  CH2_COMMON_TRAPS,
  CH2_QUIZ_QUESTIONS,
} from './ch2Data';
import './ch2.css';

const CH2_SECTIONS = [
  { id: 'indices', label: '§2.1 Indices' },
  { id: 'index-lab', label: 'Index Lab' },
  { id: 'polynomials', label: '§2.2–2.3 Polynomials' },
  { id: 'poly-lab', label: 'Poly Studio' },
  { id: 'factorization', label: '§2.4 Factorization' },
  { id: 'examples', label: 'Examples' },
  { id: 'traps', label: 'Traps' },
];

const Ch2Page: React.FC = () => {
  return (
    <TopicLayout
      chapterId="ch2"
      eyebrow="Chapter 2 · Book 2A"
      title="Laws of Indices & Polynomials"
      subtitle="Master the five laws of positive integral indices, decode polynomial anatomy, expand algebraic products with precision, and reverse them through clean factorization."
      heroFormula="a^m \times a^n = a^{m+n} \qquad \cdot \qquad (a+b)(c+d) = ac + ad + bc + bd"
      heroNote="Oxford Mathematics for the New Century · Book 2A (§2.1 – §2.4)"
      sections={CH2_SECTIONS}
      quizSectionId="quiz"
    >
      {/* =================================================================
          §2.1 Laws of Positive Integral Indices
         ================================================================= */}
      <SectionBand
        id="indices"
        variant="white"
        eyebrow="Section 2.1 · Book 2A"
        title="Laws of Positive Integral Indices"
        subtitle="Index notation is shorthand for repeated multiplication. Every index law comes directly from counting factors of the same base."
      >
        <BentoGrid cols={2}>
          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">Index Notation Foundation</span>
            <h3 className="ch2-card-title">Base &amp; Positive Integral Index</h3>
            <p className="ch2-card-copy">
              <RichMathText text="For any number $a$ and any positive integer $n$, multiplying $n$ copies of $a$ is written $a^n$, read as ‘$a$ to the power $n$’." />
            </p>
            <div className="ch2-formula-strip">
              <MathFormula
                math="\underbrace{a \times a \times a \times \cdots \times a}_{n \text{ times}} = a^n"
                display
              />
            </div>
            <p className="ch2-card-copy" style={{ marginTop: 12 }}>
              <RichMathText text="Here $a$ is called the **base** and $n$ is called the **index** (exponent). Remember: a bare variable $x$ has an implicit index of $1$ ($x = x^1$)." />
            </p>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">WS 2A Quick Check</span>
            <h3 className="ch2-card-title">Watch the Brackets on Negative Bases</h3>
            <p className="ch2-card-copy">
              <RichMathText text="Always look closely at whether the minus sign sits **inside** or **outside** the brackets before evaluating a power:" />
            </p>
            <div className="apple-table-wrap" style={{ marginTop: 14 }}>
              <table className="apple-table">
                <thead>
                  <tr>
                    <th>Expression</th>
                    <th>Expanded Meaning</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <MathFormula math="3^4" />
                    </td>
                    <td>
                      <MathFormula math="3 \times 3 \times 3 \times 3" />
                    </td>
                    <td>
                      <strong>81</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <MathFormula math="(-4)^2" />
                    </td>
                    <td>
                      <MathFormula math="(-4) \times (-4)" />
                    </td>
                    <td>
                      <strong>16</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <MathFormula math="(-5)^3" />
                    </td>
                    <td>
                      <MathFormula math="(-5) \times (-5) \times (-5)" />
                    </td>
                    <td>
                      <strong>−125</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <MathFormula math="-2^4" />
                    </td>
                    <td>
                      <MathFormula math="-(2 \times 2 \times 2 \times 2)" />
                    </td>
                    <td>
                      <strong>−16</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BentoCard>
        </BentoGrid>

        <div className="ch2-section-spacer" />

        <BentoGrid cols={3}>
          {INDEX_LAWS.map((law) => (
            <FormulaCard
              key={law.title}
              badge={law.badge}
              title={law.title}
              formula={law.formula}
              explanation={law.explanation}
              example={law.example}
              variant="light"
            />
          ))}
        </BentoGrid>
      </SectionBand>

      {/* =================================================================
          Interactive Lab 1: Index Law Visualizer & Stepper (Dark Showcase)
         ================================================================= */}
      <SectionBand
        id="index-lab"
        variant="dark"
        eyebrow="Hands-On Visual Sandbox"
        title="See Every Index Law Collapse in Real Time."
        subtitle="Pick any of the five index laws—or test negative base brackets—adjust bases and exponents, and step from repeated multiplication to the simplified power."
      >
        <IndexLawLab />
      </SectionBand>

      {/* =================================================================
          §2.2 Polynomials
         ================================================================= */}
      <SectionBand
        id="polynomials"
        variant="gray"
        eyebrow="Section 2.2 · Book 2A"
        title="Understanding Polynomials"
        subtitle="Every polynomial is built from monomial terms. Learn to spot valid polynomials, read coefficients and degrees, order terms cleanly, and evaluate with negative inputs."
      >
        <BentoGrid cols={2}>
          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.2A · Monomials &amp; Polynomials</span>
            <h3 className="ch2-card-title">What Counts as a Polynomial?</h3>
            <p className="ch2-card-copy">
              <RichMathText text="A **monomial** is a single term: a number, a variable with a **positive integral index**, or their product. A **polynomial** is a monomial or a sum of monomials." />
            </p>
            <ul className="ch2-checklist">
              <li>
                <span className="ch2-check-badge ch2-check-badge--ok">✓</span>
                <span>
                  <RichMathText text="**Valid polynomials:** $100$, $4xy$, $5 - b$, $\\dfrac{a}{2} + b^2$ (constant in denominator is fine: $\\dfrac{1}{2}a + b^2$), $6h^2 + 4k^5 - 3$." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--no">✕</span>
                <span>
                  <RichMathText text="**NOT polynomials:** $\\dfrac{1}{x}$, $\\dfrac{4}{x}$, $\\dfrac{x}{y} - 7$, $\\dfrac{2}{4 - 3y^2}$ — whenever a **variable appears in the denominator**, it is not a polynomial!" />
                </span>
              </li>
            </ul>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.2A · Anatomy Breakdown</span>
            <h3 className="ch2-card-title">Terms, Coefficients &amp; Constant Term</h3>
            <p className="ch2-card-copy">
              <RichMathText text="For $5x^2 - 7x + 1$, signs stay glued to each term. Any missing power has a coefficient of $0$ (for example, $6x^2 - 7$ has $x$-term coefficient $0$)." />
            </p>
            <div className="ch2-anatomy-showcase">
              <div className="ch2-anatomy-chip">
                <span className="ch2-anatomy-chip-term">
                  <MathFormula math="5x^2" />
                </span>
                <span className="ch2-anatomy-chip-meta">
                  <RichMathText text="$x^2$ term · Coeff $= 5$ · Deg $2$" />
                </span>
              </div>
              <div className="ch2-anatomy-chip">
                <span className="ch2-anatomy-chip-term">
                  <MathFormula math="-7x" />
                </span>
                <span className="ch2-anatomy-chip-meta">
                  <RichMathText text="$x$ term · Coeff $= -7$ · Deg $1$" />
                </span>
              </div>
              <div className="ch2-anatomy-chip">
                <span className="ch2-anatomy-chip-term">
                  <MathFormula math="+1" />
                </span>
                <span className="ch2-anatomy-chip-meta">
                  <RichMathText text="Constant term $= 1$ · Deg $0$" />
                </span>
              </div>
            </div>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.2B · Degree Rules</span>
            <h3 className="ch2-card-title">Degree of a Term &amp; of a Polynomial</h3>
            <p className="ch2-card-copy">
              <RichMathText text="**Degree of a monomial** = sum of the indices of **all** its variables (a non-zero number has degree $0$). **Degree of a polynomial** = highest degree among all its terms." />
            </p>
            <div className="apple-table-wrap" style={{ marginTop: 14 }}>
              <table className="apple-table">
                <thead>
                  <tr>
                    <th>Expression</th>
                    <th>Calculation</th>
                    <th>Degree</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <MathFormula math="3" />
                    </td>
                    <td>Constant (no variable)</td>
                    <td>
                      <strong>0</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <MathFormula math="7a^2 b^3" />
                    </td>
                    <td>
                      <MathFormula math="2 + 3" />
                    </td>
                    <td>
                      <strong>5</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <MathFormula math="-5x^2 y^4 z^6" />
                    </td>
                    <td>
                      <MathFormula math="2 + 4 + 6" />
                    </td>
                    <td>
                      <strong>12</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <MathFormula math="-xy^2 + 10x^3y + 6xy^3" />
                    </td>
                    <td>Max of (3, 4, 4)</td>
                    <td>
                      <strong>4</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.2C – §2.2D · Order &amp; Value</span>
            <h3 className="ch2-card-title">Ascending, Descending &amp; Substitution</h3>
            <ul className="ch2-checklist" style={{ marginTop: 4 }}>
              <li>
                <span className="ch2-check-badge ch2-check-badge--accent">↓</span>
                <span>
                  <RichMathText text="**Descending powers** of $x$: indices decrease left to right, e.g. $x^3 + x^2 + x + 1$." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--accent">↑</span>
                <span>
                  <RichMathText text="**Ascending powers** of $y$: indices increase left to right, e.g. $1 + y + y^2 + y^3$." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--accent">2v</span>
                <span>
                  <RichMathText text="**Two variables (WS 2B Q7):** Look ONLY at the requested letter! For $3h^2k^2 + 2h^3 - 4hk$: descending in $h$ is $2h^3 + 3h^2k^2 - 4hk$; descending in $k$ is $3h^2k^2 - 4hk + 2h^3$." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--ok">()</span>
                <span>
                  <RichMathText text="**Evaluating** $P(x)$: Wrap negative numbers in brackets! At $x = -2$, $x^2 + 3x - 7 = (-2)^2 + 3(-2) - 7 = 4 - 6 - 7 = -9$." />
                </span>
              </li>
            </ul>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* =================================================================
          §2.3 Operations of Polynomials
         ================================================================= */}
      <SectionBand
        id="operations"
        variant="white"
        eyebrow="Section 2.3 · Book 2A"
        title="Operations of Polynomials"
        subtitle="Combine like terms cleanly, distribute minus signs across every term in brackets, and multiply polynomials systematically using the distributive law."
      >
        <BentoGrid cols={3}>
          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.3A · Like vs. Unlike</span>
            <h3 className="ch2-card-title">Match Exact Variable Powers</h3>
            <p className="ch2-card-copy">
              <RichMathText text="**Like terms** have the **exact same variable(s) and indices**. Only like terms can be added or subtracted." />
            </p>
            <ul className="ch2-checklist">
              <li>
                <span className="ch2-check-badge ch2-check-badge--ok">✓</span>
                <span>
                  <RichMathText text="$8x^2 y$ and $6y x^2$ **are like terms** ($x^2 y = y x^2$)." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--ok">✓</span>
                <span>
                  <RichMathText text="$6$, $-3$, and $8$ are like constant terms." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--no">✕</span>
                <span>
                  <RichMathText text="$3a^2 b$ and $2ab^2$ are **unlike** (different indices on $a$ and $b$)." />
                </span>
              </li>
            </ul>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.3B · Add &amp; Subtract</span>
            <h3 className="ch2-card-title">The 3-Step Simplification Flow</h3>
            <p className="ch2-card-copy">
              <RichMathText text="Remove brackets (flipping all signs after a minus), group like terms together, and combine their coefficients." />
            </p>
            <div className="ch2-formula-strip">
              <MathFormula
                math="\begin{aligned} (8n^2 + 7n) - (6n^2 - 2n) &= 8n^2 + 7n - 6n^2 + 2n \\ &= (8 - 6)n^2 + (7 + 2)n \\ &= 2n^2 + 9n \end{aligned}"
                display
              />
            </div>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.3C–D · Expansion &amp; Mixed</span>
            <h3 className="ch2-card-title">Distributive Law &amp; Products</h3>
            <p className="ch2-card-copy">
              <RichMathText text="Multiply **every term** in the first bracket by **every term** in the second, then combine like terms. In mixed operations, keep products inside brackets until the minus sign is distributed!" />
            </p>
            <div className="ch2-formula-strip">
              <MathFormula
                math="\begin{aligned} x(a + b) &= xa + xb \\ (a + b)(c + d) &= ac + ad + bc + bd \end{aligned}"
                display
              />
            </div>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* =================================================================
          Interactive Lab 2: Polynomial Studio (Dark Showcase)
         ================================================================= */}
      <SectionBand
        id="poly-lab"
        variant="dark"
        eyebrow="Hands-On Visual Sandbox"
        title="Inspect Every Term. See Expansion & Factorization Unite."
        subtitle="Explore polynomial anatomy, ascending/descending arrangement, and live substitution — then switch to the 2×2 Area Model to watch (ax + b)(cx + d) expand and reverse."
      >
        <PolynomialStudioLab />
      </SectionBand>

      {/* =================================================================
          §2.4 Factorization
         ================================================================= */}
      <SectionBand
        id="factorization"
        variant="gray"
        eyebrow="Section 2.4 · Book 2A"
        title="Factorization of Polynomials"
        subtitle="Factorization is the exact reverse of expansion: turning a sum or difference of terms back into a clean product of its factors."
      >
        <BentoGrid cols={2}>
          <BentoCard variant="tinted" span={2}>
            <span className="ch2-card-kicker">§2.4A · Concept of Factorization</span>
            <h3 className="ch2-card-title">Expansion and Factorization Are Inverse Operations</h3>
            <p className="ch2-card-copy">
              <RichMathText text="Expanding removes brackets to produce a sum of terms. Factorizing extracts shared structure to rewrite that sum as a **product**. You can always check any factorized answer by expanding it back!" />
            </p>
            <div className="ch2-dual-arrow-box">
              <div className="ch2-dual-arrow-node">
                <MathFormula math="x(x + 3)" />
              </div>
              <div className="ch2-dual-arrow-mid">
                <span className="ch2-dual-arrow-top">Expansion →</span>
                <span className="ch2-dual-arrow-bot">← Factorization</span>
              </div>
              <div className="ch2-dual-arrow-node">
                <MathFormula math="x^2 + 3x" />
              </div>
            </div>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.4B · Extracting Common Factors</span>
            <h3 className="ch2-card-title">HCF, Lowest Powers &amp; Sign Flipping</h3>
            <div className="ch2-formula-strip" style={{ marginTop: 8, marginBottom: 12 }}>
              <MathFormula math="ab + ac = a(b + c) \qquad \text{and} \qquad b - a = -(a - b)" display />
            </div>
            <ul className="ch2-checklist">
              <li>
                <span className="ch2-check-badge ch2-check-badge--accent">1</span>
                <span>
                  <RichMathText text="**Numerical HCF + Lowest Variable Powers:** In $8h^2 k^2 - 6h^2 k - 2hk^2$, extract $2hk$ to get $2hk(4hk - 3h - k)$." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--accent">2</span>
                <span>
                  <RichMathText text="**Common Brackets:** $(2 - 3p)(p - q) + 6p(p - q) = (p - q)(2 + 3p)$." />
                </span>
              </li>
              <li>
                <span className="ch2-check-badge ch2-check-badge--ok">⇄</span>
                <span>
                  <RichMathText text="**Sign-Flip Trick (WS 2E Ex 3b):** Since $x - 3 = -(3 - x)$, $8(3 - x) - 5x(x - 3) = 8(3 - x) + 5x(3 - x) = (3 - x)(8 + 5x)$!" />
                </span>
              </li>
            </ul>
          </BentoCard>

          <BentoCard variant="tinted">
            <span className="ch2-card-kicker">§2.4C · Grouping Terms</span>
            <h3 className="ch2-card-title">4-Term &amp; 6-Term Grouping Strategy</h3>
            <p className="ch2-card-copy">
              <RichMathText text="When all terms do not share a single common factor, split them into pairs that produce the **same** binomial bracket:" />
            </p>
            <div className="ch2-formula-strip" style={{ marginTop: 12, marginBottom: 12 }}>
              <MathFormula
                math="\begin{aligned} mp - nq + mq - np &= (mp + mq) - (np + nq) \\ &= m(p + q) - n(p + q) \\ &= (p + q)(m - n) \end{aligned}"
                display
              />
            </div>
            <p className="ch2-card-copy">
              <RichMathText text="**Pro tip:** Always pull out any overall common factor **first** (like $2$ in $16u - 16v - 2cu + 2cv$), and rearrange terms if adjacent pairs share nothing." />
            </p>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* =================================================================
          Worked Examples & Paired Instant Drills
         ================================================================= */}
      <SectionBand
        id="examples"
        variant="white"
        eyebrow="Step-by-Step Mastery"
        title="Worked Examples & Instant Drills"
        subtitle="Six authentic problems directly from the Chapter 2 Class Worksheet—reveal one step at a time, then flip to the paired Instant Drill to test yourself."
      >
        {CH2_WORKED_EXAMPLES.map((ex) => (
          <WorkedExampleCard key={ex.number} {...ex} />
        ))}
      </SectionBand>

      {/* =================================================================
          Common Traps
         ================================================================= */}
      <SectionBand
        id="traps"
        variant="gray"
        eyebrow="Exam Radar"
        title="Four Classic Chapter 2 Traps"
        subtitle="Nearly every lost mark in indices and polynomials comes from one of these four habits. Spot the error before it happens."
      >
        <div className="ch2-traps-stack">
          {CH2_COMMON_TRAPS.map((trap) => (
            <CommonTrapCard key={trap.title} {...trap} />
          ))}
        </div>
      </SectionBand>

      {/* =================================================================
          Practice Quiz
         ================================================================= */}
      <SectionBand
        id="quiz"
        variant="white"
        eyebrow="Check Your Understanding"
        title="Chapter 2 Practice Quiz"
        subtitle="Seven questions covering all four sections (§2.1–§2.4). Score 70% or higher to earn your Chapter 2 Mastery badge."
      >
        <PracticeQuiz
          chapterId="ch2"
          title="Chapter 2 Mastery Quiz"
          questions={CH2_QUIZ_QUESTIONS}
        />
      </SectionBand>
    </TopicLayout>
  );
};

export default Ch2Page;
