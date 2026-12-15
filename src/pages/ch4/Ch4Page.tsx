import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import {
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
  ch4CommonTraps,
  ch4QuizQuestions,
  ch4WorkedExamples,
  formulaConceptCards,
  operationsFormulaCards,
  simplifyFormulaCards,
  subjectPlaybookSteps,
} from './ch4Data';
import { FractionWorkshopLab } from './FractionWorkshopLab';
import { FormulaSubjectStudioLab } from './FormulaSubjectStudioLab';
import { ChangeOfSubjectSimulator } from './ChangeOfSubjectSimulator';
import './ch4.css';

const Ch4Page: React.FC = () => {
  return (
    <TopicLayout
      chapterId="ch4"
      eyebrow="Chapter 4 · Oxford Book 2A"
      title="Algebraic Fractions & Formulae"
      subtitle="Factorize first, cancel only common factors, combine denominators with L.C.M., and isolate any target variable — even when it appears twice."
      heroFormula="\dfrac{a}{b} \pm \dfrac{c}{d} = \dfrac{ad \pm bc}{bd} \quad\cdot\quad x = \dfrac{y + b}{y - a}"
      heroNote="Golden Rule: Factorize before cancelling · Protect numerators after minus signs · Group and factor out the new subject"
      sections={[
        { id: 'simplify', label: '§4.1A Simplify' },
        { id: 'operations', label: '§4.1B Operations' },
        { id: 'lab-fractions', label: 'Fraction Lab' },
        { id: 'formulae', label: '§4.2–4.3 Formulae' },
        { id: 'lab-formula', label: 'Formula Studio' },
        { id: 'examples', label: 'Examples' },
        { id: 'traps', label: 'Traps' },
      ]}
      quizSectionId="quiz"
    >
      {/* §4.1A Meaning & Simplification */}
      <SectionBand
        id="simplify"
        variant="gray"
        eyebrow="§4.1A · Foundations"
        title="Meaning & Simplification of Algebraic Fractions"
        subtitle="Spot what qualifies as an algebraic fraction, then reduce expressions safely by extracting common factors — never cancelling individual terms."
      >
        <div className="ch4-classify-grid">
          <div className="ch4-classify-card ch4-classify-card--yes">
            <div className="ch4-classify-header">
              <span className="ch4-classify-badge ch4-classify-badge--yes">
                <CheckCircle2 size={14} />
                Algebraic Fractions
              </span>
            </div>
            <div className="ch4-expr-pills">
              <span className="ch4-expr-pill">
                <MathFormula math="\dfrac{1}{x}" />
              </span>
              <span className="ch4-expr-pill">
                <MathFormula math="\dfrac{3y}{y + 1}" />
              </span>
              <span className="ch4-expr-pill">
                <MathFormula math="\dfrac{n - 1}{mn^2}" />
              </span>
            </div>
            <p className="ch4-classify-note">
              <RichMathText text="Both numerator $A$ and denominator $B$ are polynomials, and **$B$ contains at least one variable** with $B \neq 0$." />
            </p>
          </div>

          <div className="ch4-classify-card ch4-classify-card--no">
            <div className="ch4-classify-header">
              <span className="ch4-classify-badge ch4-classify-badge--no">
                <XCircle size={14} />
                NOT Algebraic Fractions
              </span>
            </div>
            <div className="ch4-expr-pills">
              <span className="ch4-expr-pill">
                <MathFormula math="\dfrac{x}{2}" />
              </span>
              <span className="ch4-expr-pill">
                <MathFormula math="\dfrac{m - n}{5}" />
              </span>
            </div>
            <p className="ch4-classify-note">
              <RichMathText text="Their denominators ($2$ and $5$) contain **no variable** — these are ordinary polynomials written with fractional coefficients." />
            </p>
          </div>
        </div>

        <BentoGrid cols={2}>
          {simplifyFormulaCards.map((card) => (
            <FormulaCard
              key={card.title}
              variant="light"
              badge={card.badge}
              title={card.title}
              formula={card.formula}
              explanation={card.explanation}
              example={card.example}
            />
          ))}
        </BentoGrid>

        <div className="ch4-basics-strip">
          <div>
            <h3 className="ch4-basics-title">Back to Basics: Why We Never Cancel Terms</h3>
            <p className="ch4-basics-desc">
              <RichMathText text="Remember the opening puzzle on Worksheet Page 1! Splitting $36 = 30 + 6$ and cancelling piece by piece turns $\frac{36}{45}$ (which is less than $1$) into $4$. Simplification only works with **common factors**." />
            </p>
          </div>
          <div className="ch4-basics-compare">
            <div className="ch4-basics-box ch4-basics-box--wrong">
              <span className="ch4-basics-tag">Illegal Term Split</span>
              <MathFormula math="\dfrac{36}{45} = \dfrac{30 + 6}{45} \neq \dfrac{2 + 6}{3} \neq 4" />
            </div>
            <div className="ch4-basics-box ch4-basics-box--right">
              <span className="ch4-basics-tag">Legal H.C.F. Factor</span>
              <MathFormula math="\dfrac{36}{45} = \dfrac{9 \times 4}{9 \times 5} = \dfrac{4}{5}" />
            </div>
          </div>
        </div>
      </SectionBand>

      {/* §4.1B Operations of Algebraic Fractions */}
      <SectionBand
        id="operations"
        variant="white"
        eyebrow="§4.1B · Arithmetic"
        title="Operations of Algebraic Fractions"
        subtitle="Multiply and divide by factorizing and cancelling factors; add and subtract by unifying denominators using the L.C.M."
      >
        <BentoGrid cols={2}>
          {operationsFormulaCards.map((card) => (
            <FormulaCard
              key={card.title}
              variant="tinted"
              badge={card.badge}
              title={card.title}
              formula={card.formula}
              explanation={card.explanation}
              example={card.example}
            />
          ))}
        </BentoGrid>

        <div className="apple-callout" style={{ marginTop: 24 }}>
          <RichMathText text="**Exam Presentation Pro-Tip:** When adding or subtracting fractions with linear denominators like $\frac{1}{2k+1} - \frac{3}{3k-2}$, always wrap the subtracted numerator in **protective brackets**, expand and simplify the numerator, and **leave the denominator factorized** as $(2k+1)(3k-2)$ so any hidden cancellations stay visible." />
        </div>
      </SectionBand>

      {/* Lab 1: Algebraic Fraction Workshop */}
      <SectionBand
        id="lab-fractions"
        variant="dark"
        eyebrow="Interactive Showcase"
        title="See Every Cancellation & L.C.M. Move Up Close"
        subtitle="Walk step by step through four authentic Oxford S2 worksheet operations with live factor highlights and numerical invariance verification."
      >
        <FractionWorkshopLab />
      </SectionBand>

      {/* §4.2 Formulae & Substitution + §4.3 Change of Subject */}
      <SectionBand
        id="formulae"
        variant="white"
        eyebrow="§4.2 & §4.3 · Formulae"
        title="Formulae, Substitution & Change of Subject"
        subtitle="Evaluate real-world models cleanly, recognize the subject on either side of an equality, and master the 5-step playbook to isolate any target letter."
      >
        <BentoGrid cols={2}>
          {formulaConceptCards.map((card) => (
            <FormulaCard
              key={card.title}
              variant="tinted"
              badge={card.badge}
              title={card.title}
              formula={card.formula}
              explanation={card.explanation}
              example={card.example}
            />
          ))}
        </BentoGrid>

        <div style={{ marginTop: 40 }}>
          <span className="section-eyebrow">§4.3 · The 5-Step Universal Playbook</span>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.3rem, 2.2vw, 1.65rem)',
              fontWeight: 700,
              letterSpacing: '-0.025em',
              margin: '0 0 6px',
            }}
          >
            How to Change the Subject of Any S2 Formula
          </h3>
          <p className="section-subtitle" style={{ fontSize: '0.98rem' }}>
            Follow this exact order — especially Step 4 when the target variable hides in two places.
          </p>

          <div className="ch4-playbook-grid">
            {subjectPlaybookSteps.map((item) => (
              <div key={item.step} className="ch4-playbook-step">
                <span className="ch4-playbook-num">{item.step}</span>
                <h4 className="ch4-playbook-title">{item.title}</h4>
                <p className="ch4-playbook-desc">
                  <RichMathText text={item.desc} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </SectionBand>

      {/* Lab 2: Formula & Change-of-Subject Studio + Interactive Simulator */}
      <SectionBand
        id="lab-formula"
        variant="dark"
        eyebrow="Interactive Studio & Simulator"
        title="Rearrange Formulae Hands-On"
        subtitle="Practice changing the subject directly by dragging or tapping cards across the equals sign, then verify numerical equivalence with live sliders."
      >
        <ChangeOfSubjectSimulator />
        <div style={{ height: 32 }} />
        <FormulaSubjectStudioLab />
      </SectionBand>

      {/* Worked Examples + Paired Instant Drills */}
      <SectionBand
        id="examples"
        variant="gray"
        eyebrow="Step-by-Step Mastery"
        title="Worked Examples & Instant Drills"
        subtitle="Adapted directly from Oxford Book 2A Lesson Worksheets 4A–4D. Reveal each move one step at a time, then switch to the paired Instant Drill."
      >
        {ch4WorkedExamples.map((ex) => (
          <WorkedExampleCard
            key={ex.number}
            number={ex.number}
            title={ex.title}
            problem={ex.problem}
            steps={ex.steps}
            finalAnswer={ex.finalAnswer}
            instantDrill={ex.instantDrill}
          />
        ))}
      </SectionBand>

      {/* Common Traps */}
      <SectionBand
        id="traps"
        variant="white"
        eyebrow="Avoid Losing Marks"
        title="4 Classic Chapter 4 Traps"
        subtitle="Compare the most common exam mistakes side by side against the watertight algebraic method."
      >
        <BentoGrid cols={2}>
          {ch4CommonTraps.map((trap) => (
            <CommonTrapCard
              key={trap.title}
              title={trap.title}
              wrongLatex={trap.wrongLatex}
              wrongNote={trap.wrongNote}
              rightLatex={trap.rightLatex}
              rightNote={trap.rightNote}
              why={trap.why}
            />
          ))}
        </BentoGrid>
      </SectionBand>

      {/* Practice Quiz */}
      <SectionBand
        id="quiz"
        variant="gray"
        eyebrow="Test Yourself"
        title="Chapter 4 Practice Quiz"
        subtitle="7 verified questions spanning simplification, operations, substitution, and change of subject. Score 70% or higher to earn your mastery badge."
        align="center"
      >
        <PracticeQuiz
          chapterId="ch4"
          title="Chapter 4 · Algebraic Fractions & Formulae"
          questions={ch4QuizQuestions}
        />
      </SectionBand>
    </TopicLayout>
  );
};

export default Ch4Page;
