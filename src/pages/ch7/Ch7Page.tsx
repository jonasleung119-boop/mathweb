import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  Layers,
  LineChart,
  PieChart,
  TrendingUp,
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
  CH7_COMMON_TRAPS,
  CH7_QUIZ_QUESTIONS,
  CH7_WORKED_EXAMPLES,
  DIAGRAM_SELECTOR_ROWS,
  SECTION_71_FORMULAS,
  SECTION_73_FORMULAS,
} from './ch7Data';
import { HistogramPolygonLab } from './HistogramPolygonLab';
import { CumulativeOgiveLab } from './CumulativeOgiveLab';
import { MisleadingGraphsLab } from './MisleadingGraphsLab';

const CH7_SECTIONS = [
  { id: 'organization', label: '§7.1 Boundaries' },
  { id: 'histograms', label: '§7.2 Histograms' },
  { id: 'cumulative', label: '§7.3 Cumulative' },
  { id: 'choosing', label: '§7.4 Misuses' },
  { id: 'examples', label: 'Examples' },
  { id: 'traps', label: 'Common Traps' },
];

/**
 * Clean HK S2 Class Interval Anatomy Diagram (inspired by HKUGA Summary p.47)
 * Shows limits vs boundaries, class mark, class width, and the [L, U) assignment rule.
 */
const ClassAnatomyDiagram: React.FC = () => (
  <svg
    viewBox="0 0 760 215"
    width="100%"
    role="img"
    aria-label="Class interval anatomy for 51 to 55 cm and 56 to 60 cm showing boundaries, limits, class mark, and class width"
  >
    {/* Background highlight for class interval 51-55 */}
    <rect
      x={110}
      y={76}
      width={270}
      height={54}
      rx={12}
      fill="rgba(124, 58, 237, 0.08)"
      stroke="rgba(124, 58, 237, 0.25)"
      strokeWidth={1.2}
    />
    {/* Adjacent class 56-60 subtle highlight */}
    <rect
      x={380}
      y={76}
      width={270}
      height={54}
      rx={12}
      fill="rgba(14, 165, 233, 0.07)"
      stroke="rgba(14, 165, 233, 0.24)"
      strokeWidth={1.2}
    />

    {/* Class width dimension bracket */}
    <line x1={110} y1={32} x2={380} y2={32} stroke="#7c3aed" strokeWidth={1.8} />
    <line x1={110} y1={24} x2={110} y2={42} stroke="#7c3aed" strokeWidth={1.8} />
    <line x1={380} y1={24} x2={380} y2={42} stroke="#7c3aed" strokeWidth={1.8} />
    <rect x={165} y={18} width={160} height={26} rx={13} fill="#7c3aed" />
    <text x={245} y={35} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
      Class width = 55.5 − 50.5 = 5
    </text>

    {/* Next class label */}
    <text x={515} y={35} textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700">
      Next class: 56–60 (width = 5)
    </text>

    {/* Main number line */}
    <line x1={54} y1={103} x2={706} y2={103} stroke="#1d1d1f" strokeWidth={2.2} />
    <polygon points="706,98 716,103 706,108" fill="#1d1d1f" />

    {/* Lower boundary 50.5 */}
    <line x1={110} y1={70} x2={110} y2={136} stroke="#7c3aed" strokeWidth={2.4} />
    <circle cx={110} cy={103} r={5.5} fill="#7c3aed" />
    <text x={110} y={62} textAnchor="middle" fill="#7c3aed" fontSize="12" fontWeight="700">
      50.5
    </text>
    <text x={110} y={156} textAnchor="middle" fill="#7c3aed" fontSize="11" fontWeight="700">
      Lower boundary
    </text>
    <text x={110} y={171} textAnchor="middle" fill="#6e6e73" fontSize="10.5">
      (included)
    </text>

    {/* Lower limit 51 */}
    <line x1={137} y1={91} x2={137} y2={115} stroke="#1d1d1f" strokeWidth={2} />
    <text x={148} y={128} textAnchor="start" fill="#1d1d1f" fontSize="11.5" fontWeight="600">
      51 (lower limit)
    </text>

    {/* Class mark 53 */}
    <line x1={245} y1={82} x2={245} y2={124} stroke="#16a34a" strokeWidth={2.4} strokeDasharray="4 3" />
    <circle cx={245} cy={103} r={4.5} fill="#16a34a" />
    <text x={245} y={71} textAnchor="middle" fill="#15803d" fontSize="12" fontWeight="700">
      Class mark = 53
    </text>

    {/* Upper limit 55 */}
    <line x1={353} y1={91} x2={353} y2={115} stroke="#1d1d1f" strokeWidth={2} />
    <text x={344} y={128} textAnchor="end" fill="#1d1d1f" fontSize="11.5" fontWeight="600">
      55 (upper limit)
    </text>

    {/* Shared boundary 55.5 */}
    <line x1={380} y1={70} x2={380} y2={136} stroke="#0284c7" strokeWidth={2.4} />
    <circle cx={380} cy={103} r={5.5} fill="#0284c7" />
    <text x={380} y={62} textAnchor="middle" fill="#0284c7" fontSize="12.5" fontWeight="700">
      55.5
    </text>
    <text x={380} y={156} textAnchor="middle" fill="#0284c7" fontSize="11" fontWeight="700">
      Shared boundary
    </text>
    <text x={380} y={171} textAnchor="middle" fill="#6e6e73" fontSize="10.5">
      55.5 belongs to 56–60 →
    </text>

    {/* Next class mark 58 */}
    <line x1={515} y1={85} x2={515} y2={120} stroke="#0284c7" strokeWidth={1.8} strokeDasharray="4 3" />
    <text x={515} y={73} textAnchor="middle" fill="#0369a1" fontSize="11.5" fontWeight="600">
      Class mark = 58
    </text>

    {/* Upper boundary 60.5 */}
    <line x1={650} y1={70} x2={650} y2={136} stroke="#0284c7" strokeWidth={2.4} />
    <circle cx={650} cy={103} r={5.5} fill="#ffffff" stroke="#0284c7" strokeWidth={2.4} />
    <text x={650} y={62} textAnchor="middle" fill="#0284c7" fontSize="12" fontWeight="700">
      60.5
    </text>
    <text x={650} y={156} textAnchor="middle" fill="#0284c7" fontSize="11" fontWeight="700">
      Upper boundary
    </text>
    <text x={650} y={171} textAnchor="middle" fill="#6e6e73" fontSize="10.5">
      60.5 goes to 61–65 →
    </text>

    {/* Bottom rule strip */}
    <text x={380} y={202} textAnchor="middle" fill="#1d1d1f" fontSize="11.5" fontWeight="600">
      Half-open convention: 51–55 covers [50.5, 55.5) · 56–60 covers [55.5, 60.5) · 61–65 covers [60.5, 65.5)
    </text>
  </svg>
);

const Ch7Page: React.FC = () => {
  return (
    <TopicLayout
      chapterId="ch7"
      eyebrow="Chapter 7 · Data Handling"
      title="Statistical Diagrams"
      subtitle="Group continuous data with seamless class boundaries, connect histograms to frequency polygons, read quartiles from cumulative curves, and spot misleading graphs at a glance."
      heroFormula="\text{Class width} = U_{\text{boundary}} - L_{\text{boundary}}, \qquad \text{IQR} = Q_3 - Q_1"
      heroNote="Hong Kong S2 Oxford Mathematics · §7.1 Organization · §7.2 Histograms & Polygons · §7.3 Cumulative Curves · §7.4 Misuses"
      sections={CH7_SECTIONS}
      quizSectionId="quiz"
    >
      {/* ====================================================================
          §7.1 Organization of Data
         ==================================================================== */}
      <SectionBand
        id="organization"
        variant="white"
        eyebrow="Section 7.1 · Organization of Data"
        title="Limits, Boundaries, Marks & Width."
        subtitle="Continuous measurements like lengths, weights, and times have no gaps on the number line. Class boundaries bridge the written class limits so every measurement lands in exactly one interval."
      >
        <BentoCard variant="tinted" className="ch7-anatomy-card">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div>
              <span className="formula-badge">Visual Anatomy</span>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  margin: '8px 0 0',
                  letterSpacing: '-0.02em',
                }}
              >
                How Continuous Class Intervals Connect (51–55 and 56–60)
              </h3>
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <RichMathText text={'Rule: $60.5\\text{ cm}$ belongs to **61–65**, i.e. $[60.5, 65.5)$.'} />
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <ClassAnatomyDiagram />
          </div>
        </BentoCard>

        <div style={{ height: 22 }} />

        <BentoGrid cols={2}>
          {SECTION_71_FORMULAS.map((card) => (
            <FormulaCard key={card.title} {...card} />
          ))}
        </BentoGrid>
      </SectionBand>

      {/* ====================================================================
          §7.2 Histograms, Frequency Polygons & Frequency Curves
         ==================================================================== */}
      <SectionBand
        id="histograms"
        variant="gray"
        eyebrow="Section 7.2 · Continuous Distributions"
        title="Three Views of the Same Distribution."
        subtitle="A histogram, a frequency polygon, and a frequency curve represent the exact same continuous data — each highlighting a different aspect of the distribution."
      >
        <BentoGrid cols={3}>
          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span className="formula-badge">§7.2A</span>
              <BarChart3 size={18} color="var(--chapter-accent)" />
            </div>
            <h3 className="formula-title" style={{ marginBottom: 10 }}>
              Histogram
            </h3>
            <p className="formula-explanation" style={{ marginBottom: 12 }}>
              <RichMathText text="Draws touching rectangular bars with **NO gaps** between bars (since continuous data flow seamlessly). For equal class widths, bar height equals frequency." />
            </p>
            <div className="apple-callout" style={{ fontSize: '0.84rem', padding: '12px 14px' }}>
              <strong>Horizontal Axis Rule:</strong> Mark <strong>class boundaries</strong> at the
              bar edges OR <strong>class marks</strong> at bar centers — <strong>NEVER</strong>{' '}
              class limits!
            </div>
          </BentoCard>

          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span className="formula-badge">§7.2B</span>
              <LineChart size={18} color="var(--chapter-accent)" />
            </div>
            <h3 className="formula-title" style={{ marginBottom: 10 }}>
              Frequency Polygon
            </h3>
            <p className="formula-explanation" style={{ marginBottom: 12 }}>
              <RichMathText text={'Plot ordered pairs $(\\text{class mark}, \\text{frequency})$ and join adjacent points with straight segments. Always add **two extra class intervals of frequency $0$** at both ends.'} />
            </p>
            <div className="apple-callout" style={{ fontSize: '0.84rem', padding: '12px 14px' }}>
              <strong>Key Property (WS 7B Q2):</strong> The total area enclosed under a frequency
              polygon is <strong>exactly equal</strong> to the total area of the histogram bars!
            </div>
          </BentoCard>

          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span className="formula-badge">§7.2C</span>
              <TrendingUp size={18} color="var(--chapter-accent)" />
            </div>
            <h3 className="formula-title" style={{ marginBottom: 10 }}>
              Frequency Curve
            </h3>
            <p className="formula-explanation" style={{ marginBottom: 12 }}>
              <RichMathText text="Obtained by smoothly rounding a frequency polygon. Ideal for comparing **two groups on one pair of axes** (e.g. Park A vs Park B tree heights, or Class A vs Class B scores)." />
            </p>
            <div className="apple-callout" style={{ fontSize: '0.84rem', padding: '12px 14px' }}>
              <strong>Comparing Groups (WS 7B Ex. 4):</strong> Compare both the overall range of
              class boundaries AND where the peak (most data) sits horizontally.
            </div>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* ====================================================================
          Dark Showcase Band · Lab 1 (Histogram / Polygon / Curve)
         ==================================================================== */}
      <SectionBand
        id="lab-histogram"
        variant="dark"
        eyebrow="Hands-On Exploration"
        title="See How Bars, Polygons & Curves Lock Together."
        subtitle="Switch between three worksheet datasets, toggle overlays independently, and adjust any class frequency to watch the histogram, closed frequency polygon, and smooth curve update live."
      >
        <HistogramPolygonLab />
      </SectionBand>

      {/* ====================================================================
          §7.3 Cumulative Frequency Polygons & Curves
         ==================================================================== */}
      <SectionBand
        id="cumulative"
        variant="white"
        eyebrow="Section 7.3 · Cumulative Frequency"
        title="Running Totals Unlock Medians & Percentiles."
        subtitle="By summing frequencies from left to right against upper class boundaries, a cumulative frequency polygon (or smoothed curve) lets you read medians, quartiles, IQR, and threshold counts directly off the graph."
      >
        <BentoGrid cols={3}>
          {SECTION_73_FORMULAS.map((card) => (
            <FormulaCard key={card.title} {...card} />
          ))}
        </BentoGrid>

        <div style={{ height: 22 }} />

        <BentoCard variant="tinted">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 18,
            }}
          >
            <div>
              <span className="formula-badge">Rule 1 · Start at 0</span>
              <h4 style={{ margin: '8px 0 6px', fontSize: '1rem' }}>Lowest Lower Boundary</h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <RichMathText text="Always include a first row with the **lowest lower class boundary** and cumulative frequency **$0$** (e.g. $(5.95, 0)$)." />
              </p>
            </div>
            <div>
              <span className="formula-badge">Rule 2 · Upper Boundaries</span>
              <h4 style={{ margin: '8px 0 6px', fontSize: '1rem' }}>Plot Against Upper Boundaries</h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <RichMathText text="Each point $(x, c)$ means **$c$ items have values less than $x$** — so $x$ must be the upper class boundary, never the class mark." />
              </p>
            </div>
            <div>
              <span className="formula-badge">Rule 3 · Monotonic Climb</span>
              <h4 style={{ margin: '8px 0 6px', fontSize: '1rem' }}>Never Decreases</h4>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <RichMathText text={'Because frequencies are $\\ge 0$, the curve **never slopes downward** and always finishes at the total frequency $N$.'} />
              </p>
            </div>
          </div>
        </BentoCard>
      </SectionBand>

      {/* ====================================================================
          Dark Showcase Band · Lab 2 (Cumulative Ogive & Percentile Reader)
         ==================================================================== */}
      <SectionBand
        id="lab-ogive"
        variant="dark"
        eyebrow="Interactive Percentile Reader"
        title="Sweep Across Any Percentile or Cutoff."
        subtitle="Snap straight to Q₁ (25%), Median (50%), Q₃ (75%), or P₉₀ (90%) with live crosshairs, or switch to Threshold Mode to visualize the difference between 'less than x' and 'at least x'."
      >
        <CumulativeOgiveLab />
      </SectionBand>

      {/* ====================================================================
          §7.4 Choosing Suitable Diagrams & Misuses
         ==================================================================== */}
      <SectionBand
        id="choosing"
        variant="gray"
        eyebrow="Section 7.4 · Statistical Literacy"
        title="Pick the Right Chart. Expose the Wrong Ones."
        subtitle="Different questions call for different diagrams — and poorly scaled axes, inflated 2D shapes, or missing totals can distort the exact same numbers."
      >
        <BentoCard variant="light">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <span className="formula-badge">§7.4A · Diagram Selector Guide</span>
            <Layers size={18} color="var(--chapter-accent)" />
          </div>
          <div className="apple-table-wrap">
            <table className="apple-table">
              <thead>
                <tr>
                  <th>Diagram</th>
                  <th>Data Type</th>
                  <th>Best Used For</th>
                  <th>Key Watch-Out</th>
                </tr>
              </thead>
              <tbody>
                {DIAGRAM_SELECTOR_ROWS.map((row) => (
                  <tr key={row.name}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.name}</td>
                    <td style={{ color: 'var(--chapter-accent)', fontWeight: 500 }}>
                      {row.dataType}
                    </td>
                    <td style={{ whiteSpace: 'normal', minWidth: 210 }}>{row.bestFor}</td>
                    <td
                      style={{
                        whiteSpace: 'normal',
                        minWidth: 210,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {row.watchOut}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BentoCard>

        <div style={{ height: 22 }} />

        <BentoGrid cols={3}>
          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <AlertTriangle size={18} color="var(--apple-red)" />
              <span className="formula-badge">§7.4B · Misuse 1</span>
            </div>
            <h3 className="formula-title" style={{ marginBottom: 8 }}>
              Axes Marked Incorrectly
            </h3>
            <p className="formula-explanation">
              <RichMathText text="Deleting the bottom portion of the vertical axis (not starting from $0$), using uneven horizontal scales, or omitting months (e.g. Feb & May in WS 7D Test Yourself) makes tiny differences look dramatic." />
            </p>
          </BentoCard>

          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <AlertTriangle size={18} color="var(--apple-red)" />
              <span className="formula-badge">§7.4B · Misuse 2</span>
            </div>
            <h3 className="formula-title" style={{ marginBottom: 8 }}>
              Distorted 2D / 3D Sizes
            </h3>
            <p className="formula-explanation" style={{ marginBottom: 10 }}>
              <RichMathText text={'Scaling **both width and height** by $k$ multiplies 2D area by $k^2$ (doubling height $\\to 4\\times$ area; tripling $\\to 9\\times$ area). In 3D pictograms, volume scales by $k^3$ ($2^3 = 8\\times$)!'} />
            </p>
            <MathFormula math="\text{Area ratio} = k^2, \qquad \text{Volume ratio} = k^3" display />
          </BentoCard>

          <BentoCard variant="light">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <PieChart size={18} color="var(--apple-red)" />
              <span className="formula-badge">§7.4B · Misuse 3</span>
            </div>
            <h3 className="formula-title" style={{ marginBottom: 8 }}>
              Not Enough Information
            </h3>
            <p className="formula-explanation">
              <RichMathText text={'Pie charts only display **percentages** of their own total. Without knowing total group sizes, $51\\%$ of School B may actually be **fewer** students than $46\\%$ of School A.'} />
            </p>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* ====================================================================
          Dark Showcase Band · Lab 3 (Spot the Misleading Graph)
         ==================================================================== */}
      <SectionBand
        id="lab-misleading"
        variant="dark"
        eyebrow="Visual Deception Lab"
        title="Same Numbers. Completely Different Story."
        subtitle="Toggle between Misleading View and Honest View on three real Oxford worksheet scenarios — truncated y-axis, 2D area inflation, and hidden pie chart totals."
      >
        <MisleadingGraphsLab />
      </SectionBand>

      {/* ====================================================================
          Worked Examples & Paired Instant Drills
         ==================================================================== */}
      <SectionBand
        id="examples"
        variant="white"
        eyebrow="Step-by-Step Mastery"
        title="Worked Examples & Instant Drills."
        subtitle="Six authentic Oxford S2 worksheet problems spanning every section of Chapter 7. Reveal each step at your own pace, then flip to the paired Instant Drill to test yourself."
      >
        {CH7_WORKED_EXAMPLES.map((example) => (
          <WorkedExampleCard key={String(example.number)} {...example} />
        ))}
      </SectionBand>

      {/* ====================================================================
          Common Exam Traps
         ==================================================================== */}
      <SectionBand
        id="traps"
        variant="gray"
        eyebrow="Avoid Losing Marks"
        title="Four Classic Chapter 7 Traps."
        subtitle="Compare the most frequent S2 exam mistakes side-by-side with the exact Hong Kong syllabus convention."
      >
        <BentoGrid cols={2}>
          {CH7_COMMON_TRAPS.map((trap) => (
            <CommonTrapCard key={trap.title} {...trap} />
          ))}
        </BentoGrid>
      </SectionBand>

      {/* ====================================================================
          Practice Quiz
         ==================================================================== */}
      <SectionBand
        id="quiz"
        variant="white"
        eyebrow="Check Your Mastery"
        title="Chapter 7 Practice Quiz."
        subtitle="Score 70% or higher to earn your mastery badge for Statistical Diagrams. Hints and full worked explanations are built into every question."
      >
        <PracticeQuiz
          chapterId="ch7"
          title="Chapter 7 · Statistical Diagrams Quiz"
          questions={CH7_QUIZ_QUESTIONS}
        />
      </SectionBand>
    </TopicLayout>
  );
};

export default Ch7Page;
