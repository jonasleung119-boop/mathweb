import React from 'react';
import {
  BentoCard,
  BentoGrid,
  CommonTrapCard,
  FormulaCard,
  PracticeQuiz,
  RichMathText,
  SectionBand,
  TopicLayout,
  WorkedExampleCard,
} from '../../components';
import {
  COMMON_TRAPS,
  PROPORTIONS_FORMULAS,
  PROPORTION_COMPARE_ROWS,
  QUIZ_QUESTIONS,
  RATES_FORMULAS,
  RATIOS_FORMULAS,
  WORKED_EXAMPLES,
} from './ch8Data';
import { ProportionExplorerLab } from './ProportionExplorerLab';
import { RatioScaleStudioLab } from './RatioScaleStudioLab';
import './ch8.css';

const SECTIONS = [
  { id: 'rates', label: '§8.1 Rates' },
  { id: 'ratios', label: '§8.2 Ratios' },
  { id: 'proportions', label: '§8.3 Proportions' },
  { id: 'labs', label: 'Interactive Labs' },
  { id: 'examples', label: 'Worked Examples' },
  { id: 'traps', label: 'Common Traps' },
];

const Ch8Page: React.FC = () => {
  return (
    <TopicLayout
      chapterId="ch8"
      eyebrow="Chapter 8 · Book 2B"
      title="Rates, Ratios & Proportions"
      subtitle="Compare different quantities with unit rates, bridge multi-term ratios with L.C.M., convert real map scales, and see why direct and inverse proportions curve differently."
      heroFormula="\frac{y}{x} = k \quad \text{vs.} \quad xy = k"
      heroNote="HK S2 Oxford Mathematics 2B · §8.1 Rates · §8.2 Ratios · §8.3 Proportions"
      sections={SECTIONS}
      quizSectionId="quiz"
    >
      {/* §8.1 Rates */}
      <SectionBand
        id="rates"
        variant="white"
        eyebrow="§8.1 · Different Kinds, Always With Units"
        title="Rates compare one quantity per unit of another."
        subtitle="Whenever two quantities have different kinds—like distance and time, or price and weight—dividing them creates a rate with a compound unit."
      >
        <BentoGrid cols={3}>
          {RATES_FORMULAS.map((card) => (
            <FormulaCard key={card.title} {...card} />
          ))}
        </BentoGrid>

        <div className="ch8-quick-strip">
          <div className="ch8-quick-tile">
            <span className="ch8-quick-tile-kicker">Rate vs. Ratio</span>
            <h4 className="ch8-quick-tile-title">Different kinds keep their unit</h4>
            <p className="ch8-quick-tile-desc">
              <RichMathText text="Speed ($8\text{ m/s}$), price ($\$20/\text{cup}$), and pumping ($31\text{ m}^3/\text{min}$) are **rates** because numerator and denominator have different kinds." />
            </p>
          </div>

          <div className="ch8-quick-tile">
            <span className="ch8-quick-tile-kicker">Fast Conversion</span>
            <h4 className="ch8-quick-tile-title">km/h ↔ m/s &amp; dozen ↔ item</h4>
            <p className="ch8-quick-tile-desc">
              <RichMathText text="Divide $\text{km/h}$ by **3.6** to get $\text{m/s}$ (multiply by $3.6$ to reverse). For price rates per dozen, divide by $12$ to get price per item." />
            </p>
          </div>

          <div className="ch8-quick-tile">
            <span className="ch8-quick-tile-kicker">Currency &amp; Best Buy</span>
            <h4 className="ch8-quick-tile-title">Unit rates make comparisons fair</h4>
            <p className="ch8-quick-tile-desc">
              <RichMathText text="With $7.8\text{ HKD/USD}$, multiply USD by $7.8$ to get HKD and divide HKD by $7.8$ to get USD. For best buys, compare the lowest unit price." />
            </p>
          </div>
        </div>
      </SectionBand>

      {/* §8.2 Ratios */}
      <SectionBand
        id="ratios"
        variant="gray"
        eyebrow="§8.2A–D · Same Kind, Zero Units"
        title="Ratios lock relative sizes without any units."
        subtitle="Once quantities share the exact same unit, the units cancel cleanly—letting you simplify fractions and mixed units, bridge three-term chains via L.C.M., and split totals with the k-method."
      >
        <BentoGrid cols={2}>
          {RATIOS_FORMULAS.map((card) => (
            <FormulaCard key={card.title} {...card} />
          ))}
        </BentoGrid>
      </SectionBand>

      {/* §8.3 Proportions */}
      <SectionBand
        id="proportions"
        variant="white"
        eyebrow="§8.3A–D · Equal Ratios, Scales & Two Laws of Change"
        title="Proportions link map scales, linear growth, and inverse balance."
        subtitle="Master cross-multiplication and metric scale conversions, then spot immediately whether two changing quantities keep a constant ratio or a constant product."
      >
        <BentoGrid cols={2}>
          {PROPORTIONS_FORMULAS.map((card) => (
            <FormulaCard key={card.title} {...card} />
          ))}
        </BentoGrid>

        <BentoCard variant="tinted" className="ch8-compare-card">
          <div className="ch8-compare-header">
            <h3 className="ch8-compare-title">Direct vs. Inverse Proportion at a Glance</h3>
            <p className="ch8-compare-sub">
              Always ask: when one quantity increases, does the other grow or shrink?
            </p>
          </div>

          <div className="apple-table-wrap">
            <table className="apple-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Direct Proportion (§8.3C)</th>
                  <th>Inverse Proportion (§8.3D)</th>
                </tr>
              </thead>
              <tbody>
                {PROPORTION_COMPARE_ROWS.map((row) => (
                  <tr key={row.property}>
                    <td style={{ fontWeight: 600 }}>
                      <RichMathText text={row.property} />
                    </td>
                    <td className="ch8-table-cell-wrap">
                      <RichMathText text={row.direct} />
                    </td>
                    <td className="ch8-table-cell-wrap">
                      <RichMathText text={row.inverse} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BentoCard>
      </SectionBand>

      {/* Bespoke Interactive Labs (Dark Apple Showcase) */}
      <SectionBand
        id="labs"
        variant="dark"
        eyebrow="Interactive Studios"
        title="See proportionality move."
        subtitle="Drag live controls to watch direct proportion glide through the origin, inverse proportion keep rectangle area locked, L.C.M. fuse three-term ratios, and map scales convert from centimetres to kilometres."
      >
        <ProportionExplorerLab />
        <RatioScaleStudioLab />
      </SectionBand>

      {/* Worked Examples + Instant Drills */}
      <SectionBand
        id="examples"
        variant="white"
        eyebrow="Step-by-Step Mastery"
        title="Worked examples with paired instant drills."
        subtitle="Reveal one logical step at a time, then switch to the Instant Drill tab to test yourself on authentic Oxford Book 2B worksheet problems."
      >
        {WORKED_EXAMPLES.map((example) => (
          <WorkedExampleCard key={example.number} {...example} />
        ))}
      </SectionBand>

      {/* Common Traps */}
      <SectionBand
        id="traps"
        variant="gray"
        eyebrow="Exam Radar"
        title="Four Chapter 8 traps to catch before they cost marks."
        subtitle="These are the exact unit, scale, and proportion pitfalls that trip up S2 students on unit tests and exams."
      >
        <BentoGrid cols={2}>
          {COMMON_TRAPS.map((trap) => (
            <CommonTrapCard key={trap.title} {...trap} />
          ))}
        </BentoGrid>
      </SectionBand>

      {/* Practice Quiz */}
      <SectionBand
        id="quiz"
        variant="white"
        eyebrow="Chapter 8 Check-Up"
        title="Test your Chapter 8 mastery."
        subtitle="Seven verified questions spanning rates, mixed-unit ratios, three-term bridges, k-method sharing, algebraic proportions, map scales, and inverse proportion. Score 70% or higher to earn your mastery badge."
        align="center"
      >
        <PracticeQuiz
          chapterId="ch8"
          title="Chapter 8 · Rates, Ratios & Proportions Quiz"
          questions={QUIZ_QUESTIONS}
        />
      </SectionBand>
    </TopicLayout>
  );
};

export default Ch8Page;
