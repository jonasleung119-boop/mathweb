import type {
  FormulaCardProps,
  WorkedExampleCardProps,
  CommonTrapCardProps,
  QuizQuestion,
} from '../../components';

/* ==========================================================================
   Chapter 7: Statistical Diagrams & Data Presentation — Verified Data
   Source: HK S2 Oxford Mathematics 2A Lesson Worksheets 7A–7D & Self Practice
   ========================================================================== */

export interface HistogramDataset {
  id: string;
  label: string;
  title: string;
  xLabel: string;
  unit: string;
  decimals: number; // decimals of class limits (0 for integers, 1 for 1 d.p.)
  classes: {
    lowerLimit: number;
    upperLimit: number;
    lowerBoundary: number;
    upperBoundary: number;
    classMark: number;
    defaultFreq: number;
  }[];
  maxFreqSlider: number;
}

export const HISTOGRAM_DATASETS: HistogramDataset[] = [
  {
    id: 'heights',
    label: 'Student Heights (N=50)',
    title: 'Heights of 50 Students',
    xLabel: 'Height (cm)',
    unit: 'cm',
    decimals: 0,
    maxFreqSlider: 30,
    classes: [
      { lowerLimit: 130, upperLimit: 139, lowerBoundary: 129.5, upperBoundary: 139.5, classMark: 134.5, defaultFreq: 2 },
      { lowerLimit: 140, upperLimit: 149, lowerBoundary: 139.5, upperBoundary: 149.5, classMark: 144.5, defaultFreq: 15 },
      { lowerLimit: 150, upperLimit: 159, lowerBoundary: 149.5, upperBoundary: 159.5, classMark: 154.5, defaultFreq: 21 },
      { lowerLimit: 160, upperLimit: 169, lowerBoundary: 159.5, upperBoundary: 169.5, classMark: 164.5, defaultFreq: 11 },
      { lowerLimit: 170, upperLimit: 179, lowerBoundary: 169.5, upperBoundary: 179.5, classMark: 174.5, defaultFreq: 1 },
    ],
  },
  {
    id: 'sleep',
    label: 'Sleeping Times (N=40)',
    title: 'Average Sleeping Times of 40 Students',
    xLabel: 'Sleeping Time (h)',
    unit: 'h',
    decimals: 1,
    maxFreqSlider: 25,
    classes: [
      { lowerLimit: 6.0, upperLimit: 6.9, lowerBoundary: 5.95, upperBoundary: 6.95, classMark: 6.45, defaultFreq: 2 },
      { lowerLimit: 7.0, upperLimit: 7.9, lowerBoundary: 6.95, upperBoundary: 7.95, classMark: 7.45, defaultFreq: 8 },
      { lowerLimit: 8.0, upperLimit: 8.9, lowerBoundary: 7.95, upperBoundary: 8.95, classMark: 8.45, defaultFreq: 15 },
      { lowerLimit: 9.0, upperLimit: 9.9, lowerBoundary: 8.95, upperBoundary: 9.95, classMark: 9.45, defaultFreq: 10 },
      { lowerLimit: 10.0, upperLimit: 10.9, lowerBoundary: 9.95, upperBoundary: 10.95, classMark: 10.45, defaultFreq: 5 },
    ],
  },
  {
    id: 'balloons',
    label: 'Balloon Twisting (N=30)',
    title: 'Time Spent Twisting a Balloon Flower',
    xLabel: 'Time (s)',
    unit: 's',
    decimals: 0,
    maxFreqSlider: 25,
    classes: [
      { lowerLimit: 11, upperLimit: 20, lowerBoundary: 10.5, upperBoundary: 20.5, classMark: 15.5, defaultFreq: 1 },
      { lowerLimit: 21, upperLimit: 30, lowerBoundary: 20.5, upperBoundary: 30.5, classMark: 25.5, defaultFreq: 4 },
      { lowerLimit: 31, upperLimit: 40, lowerBoundary: 30.5, upperBoundary: 40.5, classMark: 35.5, defaultFreq: 17 },
      { lowerLimit: 41, upperLimit: 50, lowerBoundary: 40.5, upperBoundary: 50.5, classMark: 45.5, defaultFreq: 6 },
      { lowerLimit: 51, upperLimit: 60, lowerBoundary: 50.5, upperBoundary: 60.5, classMark: 55.5, defaultFreq: 2 },
    ],
  },
];

export interface OgiveDataset {
  id: string;
  label: string;
  title: string;
  xLabel: string;
  unit: string;
  decimals: number;
  points: { x: number; cf: number }[]; // First point is (lowestLowerBoundary, 0)
  sourceNote: string;
}

export const OGIVE_DATASETS: OgiveDataset[] = [
  {
    id: 'sleep',
    label: 'Sleeping Times (N=40)',
    title: 'Average Sleeping Times of 40 Students',
    xLabel: 'Sleeping Time (h)',
    unit: 'h',
    decimals: 2,
    sourceNote: 'WS 7C Example 1',
    points: [
      { x: 5.95, cf: 0 },
      { x: 6.95, cf: 2 },
      { x: 7.95, cf: 10 },
      { x: 8.95, cf: 25 },
      { x: 9.95, cf: 35 },
      { x: 10.95, cf: 40 },
    ],
  },
  {
    id: 'longjump',
    label: 'Long Jump (N=160)',
    title: 'Long Jump Records of 160 Students',
    xLabel: 'Record (cm)',
    unit: 'cm',
    decimals: 1,
    sourceNote: 'Self Practice Q8',
    points: [
      { x: 99.5, cf: 0 },
      { x: 149.5, cf: 10 },
      { x: 199.5, cf: 44 },
      { x: 249.5, cf: 96 },
      { x: 299.5, cf: 140 },
      { x: 349.5, cf: 156 },
      { x: 399.5, cf: 160 },
    ],
  },
  {
    id: 'heights80',
    label: 'Student Heights (N=80)',
    title: 'Heights of 80 Students',
    xLabel: 'Height (cm)',
    unit: 'cm',
    decimals: 1,
    sourceNote: 'WS 7C Exercise 1',
    points: [
      { x: 99.5, cf: 0 },
      { x: 109.5, cf: 10 },
      { x: 119.5, cf: 35 },
      { x: 129.5, cf: 65 },
      { x: 139.5, cf: 75 },
      { x: 149.5, cf: 80 },
    ],
  },
];

/* --------------------------------------------------------------------------
   §7.1 Formula Cards
   -------------------------------------------------------------------------- */
export const SECTION_71_FORMULAS: FormulaCardProps[] = [
  {
    badge: '§7.1 · Class Limits',
    title: 'Lower & Upper Class Limits',
    formula: '\\text{Class interval: } L_{\\text{limit}} \\text{–} U_{\\text{limit}}',
    explanation:
      'The smallest and largest recorded values written in a class interval. For grouped integer data like **$51\\text{ cm}\\text{–}55\\text{ cm}$**, the lower class limit is **$51\\text{ cm}$** and the upper class limit is **$55\\text{ cm}$**.',
    example: 'For $51\\text{–}55$: lower limit $= 51$, upper limit $= 55$.',
  },
  {
    badge: '§7.1 · Class Boundaries',
    title: 'Bridging Gaps for Continuous Data',
    formula: '\\text{Boundary} = \\frac{\\text{Upper limit}_{k} + \\text{Lower limit}_{k+1}}{2}',
    explanation:
      'Continuous measurements can fall between limits (like $55.3$). Class boundaries split the gap equally so adjacent intervals touch seamlessly. A boundary value itself belongs to the **higher** interval: $[L_{\\text{b}}, U_{\\text{b}})$.',
    example: 'Between $51\\text{–}55$ and $56\\text{–}60$: boundary $= \\frac{55+56}{2} = 55.5$. So $55.5$ belongs to $56\\text{–}60$.',
  },
  {
    badge: '§7.1 · Class Mark',
    title: 'Mid-point of a Class Interval',
    formula: '\\text{Class mark} = \\frac{\\text{Lower limit} + \\text{Upper limit}}{2}',
    explanation:
      'The exact center of a class interval, equally obtained from $\\frac{\\text{Lower boundary} + \\text{Upper boundary}}{2}$. Used as the horizontal coordinate when plotting **frequency polygons**.',
    example: 'For $56\\text{–}60$: class mark $= \\frac{56 + 60}{2} = 58\\text{ cm}$.',
  },
  {
    badge: '§7.1 · Class Width',
    title: 'True Span Between Boundaries',
    formula: '\\text{Class width} = \\text{Upper boundary} - \\text{Lower boundary}',
    explanation:
      'Always subtract the **class boundaries** — never the class limits! For equal-width intervals, it also equals the difference between consecutive lower limits (or consecutive class marks).',
    example: 'For $18.0\\text{–}18.9\\text{ L}$ (boundaries $17.95\\text{–}18.95$): width $= 18.95 - 17.95 = 1\\text{ L}$.',
  },
];

/* --------------------------------------------------------------------------
   §7.3 Percentile & Quartile Formula Cards
   -------------------------------------------------------------------------- */
export const SECTION_73_FORMULAS: FormulaCardProps[] = [
  {
    badge: '§7.3 · Median (Q₂)',
    title: 'Middle Value (50th Percentile)',
    formula: '\\text{Read at } \\text{Cum. Freq.} = 50\\% \\times N = \\frac{N}{2}',
    explanation:
      'Locate $50\\%$ of the total frequency $N$ on the vertical axis, move horizontally to the curve, and drop vertically to read the **median** ($Q_2$ or $P_{50}$). Half of the data lie below it.',
    example: 'If $N = 40$, read across from cum. freq. $= 20$.',
  },
  {
    badge: '§7.3 · Quartiles & IQR',
    title: 'Lower (Q₁), Upper (Q₃) & Spread',
    formula: '\\text{IQR} = Q_3 - Q_1',
    explanation:
      '**Lower quartile $Q_1$** is read at $25\\% \\times N$ ($P_{25}$). **Upper quartile $Q_3$** is read at $75\\% \\times N$ ($P_{75}$). The **inter-quartile range (IQR)** measures the spread of the middle $50\\%$ of data.',
    example: 'If $Q_1 = 58$ and $Q_3 = 82$, then $\\text{IQR} = 82 - 58 = 24$.',
  },
  {
    badge: '§7.3 · Percentiles & Thresholds',
    title: 'General Percentile & "At Least x"',
    formula: '\\text{Count}(\\ge x) = N - \\text{cf}(x), \\quad P_k \\text{ at } \\frac{k}{100}N',
    explanation:
      'Every point $(x, \\text{cf}(x))$ on a cumulative curve gives the count **less than $x$**. To find how many items are **at least $x$**, subtract from $N$. For values between $a$ and $b$, compute $\\text{cf}(b) - \\text{cf}(a)$.',
    example: 'If $N=30$ and $27$ score $<90$, then $30 - 27 = 3$ score $\\ge 90$.',
  },
];

/* --------------------------------------------------------------------------
   §7.4A Choosing Suitable Statistical Diagrams
   -------------------------------------------------------------------------- */
export interface DiagramGuideRow {
  name: string;
  dataType: string;
  bestFor: string;
  watchOut: string;
}

export const DIAGRAM_SELECTOR_ROWS: DiagramGuideRow[] = [
  {
    name: 'Bar Chart',
    dataType: 'Discrete / Categorical',
    bestFor: 'Comparing exact counts or differences between distinct categories (e.g. languages of books).',
    watchOut: 'Bars have equal gaps between them; never use for continuous grouped boundaries.',
  },
  {
    name: 'Pie Chart',
    dataType: 'Categorical / Grouped',
    bestFor: 'Showing part-to-whole percentages or proportions of a single total.',
    watchOut: 'Cannot compare actual counts across two different pie charts unless both totals are known.',
  },
  {
    name: 'Broken-line Graph',
    dataType: 'Time-series Data',
    bestFor: 'Showing trends, growth, or fluctuations over consecutive periods (months, years).',
    watchOut: 'Keep the horizontal time intervals uniform and avoid truncating the vertical axis.',
  },
  {
    name: 'Stem-and-leaf Diagram',
    dataType: 'Small Ungrouped Data',
    bestFor: 'Showing distribution shape while retaining every exact individual data value.',
    watchOut: 'Not suitable for large grouped datasets (e.g. 200 heights in class intervals).',
  },
  {
    name: 'Histogram',
    dataType: 'Grouped Continuous Data',
    bestFor: 'Displaying exact frequencies of continuous class intervals with touching bars (no gaps).',
    watchOut: 'Label the x-axis with class boundaries or class marks — NEVER class limits.',
  },
  {
    name: 'Frequency Polygon / Curve',
    dataType: 'Grouped Continuous Data',
    bestFor: 'Visualizing distribution shape and comparing 2+ groups directly on the same axes.',
    watchOut: 'Always add two extra 0-frequency class intervals at both ends to close the polygon.',
  },
  {
    name: 'Cumulative Frequency Curve',
    dataType: 'Grouped Continuous Data',
    bestFor: 'Reading medians, quartiles (Q₁, Q₃), percentiles (Pₖ), pass rates, and counts above/below x.',
    watchOut: 'Plot against upper class boundaries (starting at lowest lower boundary with 0), never class marks.',
  },
];

/* --------------------------------------------------------------------------
   Worked Examples + Paired Instant Drills (Verified against WS ans&sol)
   -------------------------------------------------------------------------- */
export const CH7_WORKED_EXAMPLES: WorkedExampleCardProps[] = [
  {
    number: 1,
    title: 'Class Limits, Boundaries, Marks & Boundary Values (§7.1)',
    problem:
      'The lengths of 30 rods (in cm) are grouped into **51–55** (freq. $4$), **56–60** (freq. $11$), **61–65** (freq. $9$), and **66–70** (freq. $6$).\n(a) Find the class mark of the 2nd class interval.\n(b) State the class limits of the 3rd class interval.\n(c) Find the class boundaries of the 1st class interval.\n(d) A rod is $60.5\\text{ cm}$ long. To which class interval does it belong?',
    steps: [
      {
        label: 'Part (a) · Class mark of 2nd interval (56–60)',
        math: '\\text{Class mark} = \\frac{56 + 60}{2} = 58\\text{ cm}',
        note: 'Average the lower class limit ($56$) and upper class limit ($60$) of the second interval.',
      },
      {
        label: 'Part (b) · Class limits of 3rd interval (61–65)',
        math: '\\text{Lower class limit} = 61\\text{ cm}, \\quad \\text{Upper class limit} = 65\\text{ cm}',
        note: 'Read the written endpoints of the 3rd class interval directly.',
      },
      {
        label: 'Part (c) · Class boundaries of 1st interval (51–55)',
        math: '\\text{Upper boundary} = \\frac{55 + 56}{2} = 55.5\\text{ cm}, \\quad \\text{Lower boundary} = 51 - 0.5 = 50.5\\text{ cm}',
        note: 'The gap between $55$ and $56$ is $1\\text{ cm}$, so we extend each limit outward by $0.5\\text{ cm}$.',
      },
      {
        label: 'Part (d) · Assigning the exact boundary value 60.5 cm',
        math: '56\\text{–}60 \\leftrightarrow [55.5, 60.5), \\quad 61\\text{–}65 \\leftrightarrow [60.5, 65.5)',
        note: 'By HK S2 convention, a boundary value belongs to the **higher** class interval. Hence $60.5\\text{ cm}$ falls into **$61\\text{ cm}\\text{–}65\\text{ cm}$**.',
      },
    ],
    finalAnswer:
      '(a) $58\\text{ cm}$ · (b) $61\\text{ cm}, 65\\text{ cm}$ · (c) $50.5\\text{ cm}, 55.5\\text{ cm}$ · (d) $61\\text{ cm}\\text{–}65\\text{ cm}$',
    instantDrill: {
      problem:
        '**WS 7A Instant Drill 1:** The weights of 40 dogs (in kg) are grouped into **0–2** ($7$), **3–5** ($13$), **6–8** ($14$), and **9–11** ($6$). Find: (a) class mark of the 3rd interval, (b) class limits of the 1st interval, (c) class boundaries of the 4th interval, (d) which interval a $2.5\\text{ kg}$ dog belongs to.',
      hint: 'Check the gap between consecutive integer limits ($1\\text{ kg}$), so half-gap $= 0.5\\text{ kg}$. Remember $2.5\\text{ kg}$ sits on the boundary between 0–2 and 3–5!',
      steps: [
        '(a) 3rd interval is 6–8: class mark $= \\frac{6+8}{2} = 7\\text{ kg}$.',
        '(b) 1st interval is 0–2: class limits are $0\\text{ kg}$ and $2\\text{ kg}$.',
        '(c) 4th interval is 9–11: class boundaries are $8.5\\text{ kg}$ and $11.5\\text{ kg}$.',
        '(d) $2.5\\text{ kg}$ is the lower boundary of 3–5 ($[2.5, 5.5)$), so it belongs to **3 kg–5 kg**.',
      ],
      answer: '(a) $7\\text{ kg}$ · (b) $0\\text{ kg}, 2\\text{ kg}$ · (c) $8.5\\text{ kg}, 11.5\\text{ kg}$ · (d) 3 kg–5 kg',
    },
  },
  {
    number: 2,
    title: 'Decimal Class Boundaries, Class Width & Percentages (§7.1)',
    problem:
      'The capacities of 20 water tanks (in L) are grouped into **18.0–18.9** ($1$), **19.0–19.9** ($3$), **20.0–20.9** ($15$), and **21.0–21.9** ($1$).\n(a) Find the class boundaries of each interval.\n(b) Find the class width.\n(c) Find the percentage of tanks with capacities less than $19.95\\text{ L}$.',
    steps: [
      {
        label: 'Part (a) · Half-gap for 1 d.p. data',
        math: '\\text{Gap} = 19.0 - 18.9 = 0.1 \\implies \\frac{0.1}{2} = 0.05\\text{ L}',
        note: 'Subtract $0.05$ from each lower limit and add $0.05$ to each upper limit: **17.95–18.95**, **18.95–19.95**, **19.95–20.95**, **20.95–21.95** L.',
      },
      {
        label: 'Part (b) · Class width from boundaries',
        math: '\\text{Class width} = 18.95 - 17.95 = 1\\text{ L}',
        note: 'Notice that subtracting limits ($18.9 - 18.0 = 0.9$) would miss the $0.1\\text{ L}$ gap!',
      },
      {
        label: 'Part (c) · Count and percentage below 19.95 L',
        math: '\\text{Count} = 1 + 3 = 4, \\qquad \\text{Percentage} = \\frac{4}{20} \\times 100\\% = 20\\%',
        note: 'Capacities less than $19.95\\text{ L}$ cover the first two intervals (17.95–18.95 and 18.95–19.95).',
      },
    ],
    finalAnswer: '(a) 17.95–18.95, 18.95–19.95, 19.95–20.95, 20.95–21.95 L · (b) $1\\text{ L}$ · (c) $20\\%$',
    instantDrill: {
      problem:
        '**WS 7A Instant Drill 2:** The widths of 20 desks (in cm) are grouped into **85.0–89.9** ($3$), **90.0–94.9** ($5$), **95.0–99.9** ($8$), and **100.0–104.9** ($4$). Find: (a) class boundaries of 95.0–99.9, (b) class width, (c) percentage of desks with widths at least $94.95\\text{ cm}$.',
      hint: 'Half-gap is $0.05\\text{ cm}$. "At least $94.95\\text{ cm}$" includes both 95.0–99.9 and 100.0–104.9.',
      steps: [
        '(a) Boundaries of 95.0–99.9 are 94.95 cm–99.95 cm.',
        '(b) Class width $= 89.95 - 84.95 = 5\\text{ cm}$.',
        '(c) Desks $\\ge 94.95\\text{ cm}$ $= 8 + 4 = 12$. Percentage $= \\frac{12}{20} \\times 100\\% = 60\\%$.',
      ],
      answer: '(a) 94.95 cm–99.95 cm · (b) $5\\text{ cm}$ · (c) $60\\%$',
    },
  },
  {
    number: 3,
    title: 'Interpreting a Frequency Polygon & Lowest Possible Value (§7.2B)',
    problem:
      'A frequency polygon of students’ heights (in cm) has vertices $(124.5, 0)$, $(134.5, 2)$, $(144.5, 15)$, $(154.5, 21)$, $(164.5, 11)$, $(174.5, 1)$, and $(184.5, 0)$.\n(a) Find the class width and total number of students.\n(b) What is the shortest possible height among the students?\n(c) Find the percentage of students with heights at least $159.5\\text{ cm}$.',
    steps: [
      {
        label: 'Part (a) · Class width & total frequency',
        math: '\\text{Width} = 144.5 - 134.5 = 10\\text{ cm}, \\qquad N = 2 + 15 + 21 + 11 + 1 = 50',
        note: 'Ignore the two extra $0$-frequency endpoints ($124.5$ and $184.5$); the 5 active intervals are 130–139 through 170–179.',
      },
      {
        label: 'Part (b) · Shortest possible height = lowest class boundary',
        math: '\\text{Lower boundary of first class} = 134.5 - \\frac{10}{2} = 129.5\\text{ cm}',
        note: 'The first non-zero class (130–139) has boundaries 129.5 cm–139.5 cm, so the shortest possible height is **$129.5\\text{ cm}$**.',
      },
      {
        label: 'Part (c) · Percentage with height ≥ 159.5 cm',
        math: '\\text{Count} = 11 + 1 = 12, \\qquad \\text{Percentage} = \\frac{12}{50} \\times 100\\% = 24\\%',
        note: 'Heights $\\ge 159.5\\text{ cm}$ correspond to intervals with class marks $164.5$ (160–169) and $174.5$ (170–179).',
      },
    ],
    finalAnswer: '(a) Width $= 10\\text{ cm}$, $N = 50$ · (b) $129.5\\text{ cm}$ · (c) $24\\%$',
    instantDrill: {
      problem:
        '**WS 7B Instant Drill 3:** A frequency polygon of S2A Chinese test scores has vertices $(44.5, 0)$, $(54.5, 7)$, $(64.5, 12)$, $(74.5, 18)$, $(84.5, 1)$, $(94.5, 2)$, $(104.5, 0)$. Find: (a) total students, (b) lowest possible score, (c) percentage of students who get less than $69.5$.',
      hint: 'Class width is $64.5 - 54.5 = 10$, so half-width is $5$. Scores $< 69.5$ are the first two active classes (50–59 and 60–69).',
      steps: [
        '(a) Total students $= 7 + 12 + 18 + 1 + 2 = 40$.',
        '(b) First active class mark is $54.5$; lower boundary $= 54.5 - 5 = 49.5$.',
        '(c) Students scoring $< 69.5$ $= 7 + 12 = 19$. Percentage $= \\frac{19}{40} \\times 100\\% = 47.5\\%$.',
      ],
      answer: '(a) $40$ · (b) $49.5$ · (c) $47.5\\%$',
    },
  },
  {
    number: 4,
    title: 'Building a "Less Than" Cumulative Frequency Table (§7.3A)',
    problem:
      'The average sleeping times of 40 students (in hours) are grouped into **6.0–6.9** ($2$), **7.0–7.9** ($8$), **8.0–8.9** ($15$), **9.0–9.9** ($10$), and **10.0–10.9** ($5$). Construct the cumulative frequency table and list the ordered pairs for the cumulative frequency polygon.',
    steps: [
      {
        label: 'Step 1 · Identify every class boundary',
        math: '5.95,\\; 6.95,\\; 7.95,\\; 8.95,\\; 9.95,\\; 10.95\\text{ h}',
        note: 'Because limits are to $1\\text{ d.p.}$, shift by $0.05\\text{ h}$. Start with the lowest lower boundary **$5.95\\text{ h}$** at cumulative frequency **$0$**.',
      },
      {
        label: 'Step 2 · Add frequencies cumulatively',
        math: '0 \\xrightarrow{+2} 2 \\xrightarrow{+8} 10 \\xrightarrow{+15} 25 \\xrightarrow{+10} 35 \\xrightarrow{+5} 40',
        note: 'Each running total counts all students sleeping **less than** that upper class boundary.',
      },
      {
        label: 'Step 3 · Verify total & write ordered pairs',
        math: '(5.95, 0),\\; (6.95, 2),\\; (7.95, 10),\\; (8.95, 25),\\; (9.95, 35),\\; (10.95, 40)',
        note: 'The final cumulative frequency equals $40 = N$, confirming zero arithmetic errors.',
      },
    ],
    finalAnswer: '$(5.95, 0),\\; (6.95, 2),\\; (7.95, 10),\\; (8.95, 25),\\; (9.95, 35),\\; (10.95, 40)$',
    instantDrill: {
      problem:
        '**WS 7C Instant Drill 1:** The expenditures of 50 cafe customers are grouped into **\\$31–\\$60** ($13$), **\\$61–\\$90** ($21$), **\\$91–\\$120** ($4$), **\\$121–\\$150** ($5$), **\\$151–\\$180** ($7$). Write the 6 ordered pairs (Expenditure less than, Cum. freq.) for the cumulative frequency polygon.',
      hint: 'Start at lower boundary \\$30.5 with cumulative frequency $0$, then add each class frequency step by step.',
      steps: [
        'Boundaries: \\$30.5, \\$60.5, \\$90.5, \\$120.5, \\$150.5, \\$180.5.',
        'Running sums: $0$, $13$, $13+21=34$, $34+4=38$, $38+5=43$, $43+7=50$.',
      ],
      answer: '$(30.5, 0),\\; (60.5, 13),\\; (90.5, 34),\\; (120.5, 38),\\; (150.5, 43),\\; (180.5, 50)$',
    },
  },
  {
    number: 5,
    title: 'Reading "At Least" & Interval Percentages from an Ogive (§7.3B)',
    problem:
      'From the cumulative frequency curve of S2B test scores (total $N = 30$ students), the curve passes through $(60, 6)$, $(70, 15)$, and $(90, 27)$.\n(a) How many students get (i) less than $60$ marks, (ii) $90$ marks or above?\n(b) Students scoring between $70$ and $90$ marks earn Grade B. Amy claims more than $50\\%$ of students get Grade B. Do you agree? Explain.',
    steps: [
      {
        label: 'Part (a)(i) · Direct "less than" reading',
        math: '\\text{cf}(60) = 6\\text{ students}',
        note: 'Read straight up from $60$ marks to the curve and across to the vertical axis: $6$ students score less than $60$ marks.',
      },
      {
        label: 'Part (a)(ii) · Subtract from total N for "90 or above"',
        math: '\\text{Count}(\\ge 90) = 30 - 27 = 3\\text{ students}',
        note: 'Since $27$ students score less than $90$ marks out of $30$ total, the remaining $30 - 27 = 3$ score $90$ marks or above.',
      },
      {
        label: 'Part (b) · Difference of cumulative frequencies & percentage',
        math: '\\text{Grade B count} = 27 - 15 = 12, \\qquad \\frac{12}{30} \\times 100\\% = 40\\% < 50\\%',
        note: 'Since $40\\% < 50\\%$, we **disagree** with Amy’s claim.',
      },
    ],
    finalAnswer: '(a)(i) $6$ · (a)(ii) $3$ · (b) Disagree ($40\\% < 50\\%$)',
    instantDrill: {
      problem:
        '**WS 7C Instant Drill 3:** From the cumulative frequency curve of $40$ fishes in a tank, the curve passes through $(20, 5)$, $(23.5, 13)$, $(30, 30)$, and $(35, 34)$ (lengths in cm). Find: (a)(i) fishes below $20\\text{ cm}$, (a)(ii) fishes $35\\text{ cm}$ or above, (b) whether more than $30\\%$ have lengths between $23.5\\text{ cm}$ and $30\\text{ cm}$.',
      hint: 'Use $N - \\text{cf}(35)$ for "35 cm or above", and $\\text{cf}(30) - \\text{cf}(23.5)$ for the interval count.',
      steps: [
        '(a)(i) Below $20\\text{ cm}$: $\\text{cf}(20) = 5$ fishes.',
        '(a)(ii) $35\\text{ cm}$ or above: $40 - 34 = 6$ fishes.',
        '(b) Between $23.5\\text{ cm}$ and $30\\text{ cm}$: $30 - 13 = 17$ fishes. Percentage $= \\frac{17}{40} \\times 100\\% = 42.5\\% > 30\\%$, so **agree**!',
      ],
      answer: '(a)(i) $5$ · (a)(ii) $6$ · (b) Agree ($42.5\\% > 30\\%$)',
    },
  },
  {
    number: 6,
    title: 'Quantifying Truncated Axes & 2D Area Distortion (§7.4B)',
    problem:
      '(Part A · WS 7D Ex. 2) A histogram with vertical axis starting at $370$ shows $372$ students spending **\\$100–\\$200** and $390$ students spending **\\$400–\\$500** on transport. Find the true percentage increase (cor. to $0.1\\%$) and explain why the graph misleads.\n(Part B · WS 7D Ex. 3) ABC Restaurant had $4$ branches in 2018 (drawn as rectangle A: width $2$, height $4$) and $8$ branches in 2020 (rectangle B: width $4$, height $8$). Compare the area ratio with the actual ratio.',
    steps: [
      {
        label: 'Part A · True % increase vs visual height illusion',
        math: '\\frac{390 - 372}{372} \\times 100\\% = \\frac{18}{372} \\times 100\\% \\approx 4.8\\%',
        note: 'Because the vertical axis starts at $370$ instead of $0$, the drawn bar heights are $2$ units vs $20$ units ($10\\times$ taller!), exaggerating a tiny $4.8\\%$ increase.',
      },
      {
        label: 'Part B · Area ratio of rectangles',
        math: '\\frac{\\text{Area}(B)}{\\text{Area}(A)} = \\frac{4 \\times 8}{2 \\times 4} = \\frac{32}{8} = 4',
        note: 'Because both width AND height doubled, rectangle B has **$4$ times** the area of rectangle A.',
      },
      {
        label: 'Part B · Actual branch ratio & conclusion',
        math: '\\frac{\\text{Branches in 2020}}{\\text{Branches in 2018}} = \\frac{8}{4} = 2',
        note: 'Branches only **doubled** ($2\\times$), so the chart misleads readers into comparing 2D areas ($4\\times$) instead of 1D heights ($2\\times$).',
      },
    ],
    finalAnswer: 'Part A: $+4.8\\%$ (truncated y-axis) · Part B: Area ratio $= 4\\times$, actual ratio $= 2\\times$',
    instantDrill: {
      problem:
        '**WS 7D Instant Drill 3:** Sales of Beautiful Shampoo rose from $900$ units in 2019 (triangle $P$: base $8$, height $9$) to $2\\,700$ units in 2020 (triangle $Q$: base $24$, height $27$). Find: (a) how many times $\\text{Area}(Q)$ is of $\\text{Area}(P)$, (b) how many times the 2020 sales volume is of 2019, (c) how the diagram misleads.',
      hint: 'Use $\\text{Area} = \\frac{1}{2} \\times \\text{base} \\times \\text{height}$. Notice both base and height tripled!',
      steps: [
        '(a) $\\text{Area}(P) = \\frac{1}{2}(8)(9) = 36$, $\\text{Area}(Q) = \\frac{1}{2}(24)(27) = 324 \\implies \\frac{324}{36} = 9$ times.',
        '(b) Actual sales ratio $= \\frac{2\\,700}{900} = 3$ times.',
        '(c) Misleads readers to compare sales by **areas** ($9\\times$) instead of **heights** ($3\\times$).',
      ],
      answer: '(a) $9$ times · (b) $3$ times · (c) Compares 2D areas instead of heights',
    },
  },
];

/* --------------------------------------------------------------------------
   Common Traps (Wrong vs Correct)
   -------------------------------------------------------------------------- */
export const CH7_COMMON_TRAPS: CommonTrapCardProps[] = [
  {
    title: 'Subtracting Class Limits Instead of Class Boundaries for Class Width',
    wrongLatex: '\\text{For } 51\\text{–}55: \\quad \\text{Class width} = 55 - 51 = 4',
    wrongNote: 'Ignores the continuous half-unit extensions below $51$ and above $55$.',
    rightLatex: '\\text{For } 51\\text{–}55 \\; (50.5\\text{–}55.5): \\quad \\text{Class width} = 55.5 - 50.5 = 5',
    rightNote: 'Always subtract lower class boundary from upper class boundary!',
    why: 'The interval **51–55** holds 5 integer values ($51, 52, 53, 54, 55$) and every continuous value in $[50.5, 55.5)$, giving a true width of $5$.',
  },
  {
    title: 'Forgetting the Two 0-Frequency Endpoints on a Frequency Polygon',
    wrongLatex: '\\text{Plot only } (23, 6),\\; (28, 10),\\; (33, 15)',
    wrongNote: 'Leaves the polygon hanging mid-air instead of meeting the horizontal axis.',
    rightLatex: '\\text{Plot } \\mathbf{(18, 0)},\\; (23, 6),\\; (28, 10),\\; (33, 15),\\; \\mathbf{(38, 0)}',
    rightNote: 'Add one extra class interval of frequency $0$ before the first class and one after the last.',
    why: 'Closing the polygon on the x-axis guarantees that the area under the frequency polygon equals the total area of the histogram bars.',
  },
  {
    title: 'Plotting Cumulative Frequency at Class Marks Instead of Upper Boundaries',
    wrongLatex: '\\text{Plot } (25.5, 6),\\; (35.5, 22),\\; (45.5, 30)',
    wrongNote: 'Shifts the entire cumulative curve left by half a class width and skips $(20.5, 0)$.',
    rightLatex: '\\text{Plot } \\mathbf{(20.5, 0)},\\; (30.5, 6),\\; (40.5, 22),\\; (50.5, 30)',
    rightNote: 'Always plot against **upper class boundaries**, starting at **(lowest lower boundary, 0)**.',
    why: 'We only know all $6$ items in **21–30** are less than the upper boundary $30.5$ — NOT less than the midpoint $25.5$!',
  },
  {
    title: 'Reading "At Least x" Directly Without Subtracting from N',
    wrongLatex: '\\text{cf}(90) = 27 \\implies 27 \\text{ students score } \\ge 90',
    wrongNote: 'Confuses "less than $90$" with "$90$ or above"!',
    rightLatex: '\\text{Count}(\\ge 90) = N - \\text{cf}(90) = 30 - 27 = 3',
    rightNote: 'For "at least $x$", "more than $x$", or "top $k$ candidates", always subtract from total $N$.',
    why: 'A cumulative frequency curve always measures the count **less than** $x$ from the bottom up; the upper tail is $N - \\text{cf}(x)$.',
  },
];

/* --------------------------------------------------------------------------
   7 Mathematically Verified Practice Quiz Questions
   -------------------------------------------------------------------------- */
export const CH7_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'ch7-q1',
    prompt:
      'The lengths of 30 rods (in cm) are grouped into **51–55**, **56–60**, **61–65**, and **66–70**. What is the **class width**, and to which class interval does a rod of length $60.5\\text{ cm}$ belong?',
    options: [
      'Class width $4\\text{ cm}$; interval 56–60',
      'Class width $5\\text{ cm}$; interval 56–60',
      'Class width $5\\text{ cm}$; interval 61–65',
      'Class width $4\\text{ cm}$; interval 61–65',
    ],
    correctIndex: 2,
    hint: 'Find the class boundaries of 51–55 first, and remember that a boundary value like $60.5$ belongs to the higher interval $[60.5, 65.5)$.',
    explanation:
      'The class boundaries of 51–55 are $50.5\\text{ cm}$ and $55.5\\text{ cm}$, so $\\text{class width} = 55.5 - 50.5 = 5\\text{ cm}$. Interval 56–60 covers $[55.5, 60.5)$ while 61–65 covers $[60.5, 65.5)$, so $60.5\\text{ cm}$ belongs to **61–65**.',
  },
  {
    id: 'ch7-q2',
    prompt:
      'A frequency distribution table has consecutive intervals **18.0–18.9** and **19.0–19.9** (in L). What are the **class boundaries** and **class mark** of **19.0–19.9**?',
    options: [
      'Boundaries $18.95\\text{ L}\\text{–}19.95\\text{ L}$; class mark $19.45\\text{ L}$',
      'Boundaries $18.5\\text{ L}\\text{–}19.5\\text{ L}$; class mark $19.45\\text{ L}$',
      'Boundaries $18.95\\text{ L}\\text{–}19.95\\text{ L}$; class mark $19.5\\text{ L}$',
      'Boundaries $19.0\\text{ L}\\text{–}19.9\\text{ L}$; class mark $19.45\\text{ L}$',
    ],
    correctIndex: 0,
    hint: 'The gap between $18.9$ and $19.0$ is $0.1$, so half the gap is $0.05$. Average the limits to get the class mark.',
    explanation:
      'Lower boundary $= \\frac{18.9 + 19.0}{2} = 18.95\\text{ L}$ and upper boundary $= 19.95\\text{ L}$. Class mark $= \\frac{19.0 + 19.9}{2} = 19.45\\text{ L}$.',
  },
  {
    id: 'ch7-q3',
    prompt:
      'A frequency polygon of S2A test scores has active (non-zero) vertices at class marks $54.5, 64.5, 74.5, 84.5, 94.5$. Which two **zero-frequency endpoints** must be added, and what is the **lowest possible score**?',
    options: [
      'Endpoints $49.5$ and $99.5$; lowest possible score $50$',
      'Endpoints $44.5$ and $104.5$; lowest possible score $49.5$',
      'Endpoints $44.5$ and $104.5$; lowest possible score $44.5$',
      'Endpoints $50$ and $100$; lowest possible score $49.5$',
    ],
    correctIndex: 1,
    hint: 'Class width $= 64.5 - 54.5 = 10$. Step one full class width outside the first and last class marks for endpoints, and step half a width below $54.5$ for the lowest boundary.',
    explanation:
      'Class width $= 10$, so the extra zero-frequency class marks are $54.5 - 10 = 44.5$ and $94.5 + 10 = 104.5$. The first active class (50–59, mark $54.5$) has lower class boundary $54.5 - 5 = 49.5$, which is the lowest possible score.',
  },
  {
    id: 'ch7-q4',
    prompt:
      'Test scores of $30$ students are grouped as **21–30** ($6$), **31–40** ($16$), and **41–50** ($8$). Which list of ordered pairs correctly constructs the **cumulative frequency polygon**?',
    options: [
      '$(25.5, 6),\\; (35.5, 22),\\; (45.5, 30)$',
      '$(20.5, 0),\\; (30.5, 6),\\; (40.5, 16),\\; (50.5, 8)$',
      '$(20.5, 0),\\; (30.5, 6),\\; (40.5, 22),\\; (50.5, 30)$',
      '$(21, 0),\\; (30, 6),\\; (40, 22),\\; (50, 30)$',
    ],
    correctIndex: 2,
    hint: 'Start at (lowest lower boundary, 0), then pair each upper class boundary with the running total of frequencies.',
    explanation:
      'Class boundaries are $20.5, 30.5, 40.5, 50.5$. Starting at $(20.5, 0)$, the cumulative totals are $6$, $6+16 = 22$, and $22+8 = 30$, giving $(20.5, 0), (30.5, 6), (40.5, 22), (50.5, 30)$.',
  },
  {
    id: 'ch7-q5',
    prompt:
      'From the cumulative frequency curve of $80$ students’ scores, $Q_1 = 58$ marks, the median $= 70$ marks, and $Q_3 = 82$ marks. At what cumulative frequency was **$Q_3$** read, and what is the **IQR**?',
    options: [
      'Cum. freq. $40$; $\\text{IQR} = 12$ marks',
      'Cum. freq. $60$; $\\text{IQR} = 24$ marks',
      'Cum. freq. $75$; $\\text{IQR} = 24$ marks',
      'Cum. freq. $60$; $\\text{IQR} = 12$ marks',
    ],
    correctIndex: 1,
    hint: '$Q_3$ is the $75\\text{th}$ percentile ($75\\%$ of $N$), and $\\text{IQR} = Q_3 - Q_1$.',
    explanation:
      'For $N = 80$, $Q_3$ is read at cumulative frequency $75\\% \\times 80 = 60$. The inter-quartile range is $\\text{IQR} = Q_3 - Q_1 = 82 - 58 = 24$ marks.',
  },
  {
    id: 'ch7-q6',
    prompt:
      'A cumulative frequency curve shows the exam scores of $60$ candidates. From the curve, $28$ scored $< 60$ marks, $40$ scored $< 80$ marks, and $50$ scored $< 87$ marks. How many scored **at least $87$ marks**, and what percentage scored **between $60$ and $80$ marks**?',
    options: [
      '$50$ candidates; $20\\%$',
      '$10$ candidates; $20\\%$',
      '$10$ candidates; $66.7\\%$',
      '$10$ candidates; $40\\%$',
    ],
    correctIndex: 1,
    hint: 'Subtract from $60$ for "at least $87$ marks", and compute $\\text{cf}(80) - \\text{cf}(60)$ for the interval count.',
    explanation:
      'Candidates scoring $\\ge 87$ marks $= 60 - 50 = 10$. Candidates between $60$ and $80$ marks $= 40 - 28 = 12$, which is $\\frac{12}{60} \\times 100\\% = 20\\%$.',
  },
  {
    id: 'ch7-q7',
    prompt:
      'Shampoo sales rose from $900$ units in 2019 to $2\\,700$ units in 2020 ($3\\times$). A designer draws two similar triangles whose **heights AND bases** are both in the ratio $1 : 3$. How many times larger is the 2020 triangle’s **area**, and why is the chart misleading?',
    options: [
      '$3$ times larger; because the vertical axis does not start at $0$',
      '$6$ times larger; because triangles cannot represent sales figures',
      '$9$ times larger; because readers compare 2D areas instead of heights',
      '$27$ times larger; because volume scales with the cube of height',
    ],
    correctIndex: 2,
    hint: 'When both the base and the height of a 2D shape are multiplied by $k$, its area is multiplied by $k^2$.',
    explanation:
      'Since both base and height tripled ($k = 3$), the area ratio is $3^2 = 9$ times even though actual sales only tripled ($3\\times$). This misleads readers into comparing 2D areas instead of 1D heights.',
  },
];
