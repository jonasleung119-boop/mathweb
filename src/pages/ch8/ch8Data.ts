import type {
  CommonTrapCardProps,
  FormulaCardProps,
  QuizQuestion,
  WorkedExampleCardProps,
} from '../../components';

export const RATES_FORMULAS: FormulaCardProps[] = [
  {
    badge: '§8.1 Definition',
    title: 'What Is a Rate?',
    formula: '\\text{Rate} = \\frac{\\text{Quantity } A}{\\text{Quantity } B}',
    explanation:
      'Compares two quantities of **different kinds** by division—expressing one quantity per unit of another. A rate **always carries a unit** (such as $\\text{m/s}$, $\\text{km/h}$, $\\text{HKD/USD}$, or $\\text{words/min}$).',
    example: '3 cups cost \\$60 $\\implies \\text{Price rate} = \\dfrac{\\$60}{3\\text{ cups}} = \\$20/\\text{cup}$',
  },
  {
    badge: 'Speed & Journeys',
    title: 'Speed Triangle & Average Speed',
    formula: 'S = \\frac{D}{T}, \\qquad \\text{Avg Speed} = \\frac{\\text{Total Distance}}{\\text{Total Time}}',
    explanation:
      'Rearrange freely: $D = S \\times T$ and $T = \\dfrac{D}{S}$. For multi-stage journeys, divide **total distance** by **total time**—never take the mean of two speeds.',
    example: '$180\\text{ km}$ in $3\\text{ h} \\implies \\text{Avg speed} = 60\\text{ km/h}$',
  },
  {
    badge: 'Unit Conversion',
    title: 'Converting Units & Best Buy',
    formula: '1\\text{ km/h} = \\frac{1\\,000\\text{ m}}{3\\,600\\text{ s}} = \\frac{1}{3.6}\\text{ m/s}',
    explanation:
      'Convert numerator and denominator units step by step ($\\text{km/h} \\div 3.6 = \\text{m/s}$). To find the **best buy**, compare unit rates per kg, per L, or per item.',
    example: '$56\\text{ cm}$ in $4\\text{ weeks} = \\dfrac{56\\text{ cm}}{28\\text{ days}} = 2\\text{ cm/day}$',
  },
];

export const RATIOS_FORMULAS: FormulaCardProps[] = [
  {
    badge: '§8.2A–B Concept',
    title: 'Equivalent & Simplest Ratios',
    formula: 'a : b = (a \\times k) : (b \\times k) = \\frac{a}{k} : \\frac{b}{k} \\quad (k \\neq 0)',
    explanation:
      'Compares quantities of the **same kind** with **no unit** (order matters: $p : q \\neq q : p$). Convert mixed units first, clear fractions by denominator L.C.M. or decimals by $\\times 10^n$, then divide by the H.C.F.',
    example: '$1\\text{ h} : 45\\text{ min} = 60 : 45 = 4 : 3$',
  },
  {
    badge: '§8.2C Three-Term Bridge',
    title: 'Combining Two Ratios into a : b : c',
    formula: '\\begin{aligned} a : b &= p : q \\\\ b : c &= r : s \\end{aligned} \\;\\xrightarrow{\\operatorname{L.C.M.}(q,\\, r)}\\; a : b : c',
    explanation:
      'Find the **common term** shared by both ratios (it can be $b$, $a$, or $c$). Scale both ratios so that shared term equals their L.C.M., then write $a : b : c$ in the requested order.',
    example: '$a:b = 1:6,\\; b:c = 3:4 = 6:8 \\implies a:b:c = 1:6:8$',
  },
  {
    badge: '§8.2D Golden Method',
    title: 'The k-Method for Word Problems',
    formula: 'a : b : c = p : q : r \\implies a = pk,\\; b = qk,\\; c = rk \\;\\; (k \\neq 0)',
    explanation:
      'Turn any ratio into clean algebra using one common multiplier $k$. Substitute into the given total, single share, or value equation, solve for $k$, then compute every actual quantity.',
    example: '$2k + 3k = 560 \\implies k = 112 \\implies 224\\text{ mL}$ and $336\\text{ mL}$',
  },
  {
    badge: '§8.2D Direct Split',
    title: 'Proportional Share Formula',
    formula: '\\text{Share of } a = \\text{Total} \\times \\frac{p}{p + q + r}',
    explanation:
      'When the total amount is known directly, multiply the total by each part’s fraction of all ratio parts combined. Works identically for 2-term and 3-term splits.',
    example: '$420\\text{ mL}$ milk-tea in $1:6 \\implies \\text{Tea} = 420 \\times \\dfrac{6}{7} = 360\\text{ mL}$',
  },
];

export const PROPORTIONS_FORMULAS: FormulaCardProps[] = [
  {
    badge: '§8.3A Proportions',
    title: 'Equal Ratios & Cross-Multiplication',
    formula: 'a : b = c : d \\iff \\frac{a}{b} = \\frac{c}{d} \\iff ad = bc \\quad (b,\\, d \\neq 0)',
    explanation:
      'A proportion states that two ratios are equal. Cross-multiply to solve equations for unknowns or isolate $a : b$, then apply the $k$-method to evaluate expressions like $(2a + b) : (3a - b)$.',
    example: '$x : 6 = (x + 6) : 10 \\implies 10x = 6(x + 6) \\implies x = 9$',
  },
  {
    badge: '§8.3B Scale Drawings',
    title: 'Scale Ratio 1 : n',
    formula: '\\text{Scale} = \\frac{\\text{Length in Scale Drawing}}{\\text{Actual Length}} = 1 : n',
    explanation:
      '$n > 1$ is a **reduction** (maps, floor plans); $n < 1$ is an **enlargement** (insects, microchips). Always convert to the same unit first: $1\\text{ m} = 100\\text{ cm}$ and $1\\text{ km} = 100\\,000\\text{ cm}$.',
    example: '$20\\text{ cm} : 100\\text{ m} = 20 : 10\\,000 = 1 : 500$',
  },
  {
    badge: '§8.3C Direct Proportion',
    title: 'Constant Ratio (Line Through Origin)',
    formula: '\\frac{y}{x} = k \\quad \\Longleftrightarrow \\quad y = kx \\quad \\Longleftrightarrow \\quad \\frac{x_1}{y_1} = \\frac{x_2}{y_2}',
    explanation:
      'The **ratio** $y / x$ stays constant ($x_1 : x_2 = y_1 : y_2$). When $x$ doubles, $y$ **doubles**. Its graph is a **straight line** passing through the **origin** $(0, 0)$.',
    example: '$4$ cans cost \\$24 $\\implies \\dfrac{4}{24} = \\dfrac{7}{a} \\implies a = \\$42$',
  },
  {
    badge: '§8.3D Inverse Proportion',
    title: 'Constant Product (Smooth Hyperbola)',
    formula: 'xy = k \\quad \\Longleftrightarrow \\quad y = \\frac{k}{x} \\quad \\Longleftrightarrow \\quad x_1 y_1 = x_2 y_2',
    explanation:
      'The **product** $xy$ stays constant ($x_1 : x_2 = y_2 : y_1$). When $x$ doubles, $y$ **halves**. Its graph is a smooth **hyperbola** that approaches both axes without touching them.',
    example: '$4$ helpers take $40\\text{ min} \\implies 4 \\times 40 = 16x \\implies x = 10$ helpers',
  },
];

export const PROPORTION_COMPARE_ROWS = [
  {
    property: 'Invariant Constant',
    direct: '$\\dfrac{y}{x} = k$ (constant quotient)',
    inverse: '$x \\cdot y = k$ (constant product)',
  },
  {
    property: 'Equation Form',
    direct: '$y = kx \\; (k \\neq 0)$',
    inverse: '$y = \\dfrac{k}{x} \\; (k \\neq 0)$',
  },
  {
    property: 'Two-Pair Formula',
    direct: '$\\dfrac{x_1}{y_1} = \\dfrac{x_2}{y_2}$ ($x_1 : x_2 = y_1 : y_2$)',
    inverse: '$x_1 y_1 = x_2 y_2$ ($x_1 : x_2 = y_2 : y_1$)',
  },
  {
    property: 'When $x$ Doubles ($\\times 2$)',
    direct: '$y$ **doubles** ($\\times 2$)',
    inverse: '$y$ **halves** ($\\div 2$)',
  },
  {
    property: 'Graph Shape ($x, y > 0$)',
    direct: 'Straight line through the **origin** $(0, 0)$',
    inverse: 'Smooth **hyperbola** (constant rectangle area $xy = k$)',
  },
  {
    property: 'Classic S2 Contexts',
    direct: 'Distance vs. time (fixed speed), cost vs. cans, flour vs. cakes',
    inverse: 'Workers vs. days, pumps vs. time, speed vs. journey time',
  },
];

export const WORKED_EXAMPLES: WorkedExampleCardProps[] = [
  {
    number: 1,
    title: '§8.1 Finding & Converting Unit Rates',
    problem:
      'A plant grows $56\\text{ cm}$ in $4\\text{ weeks}$. Find the growth rate of the plant in:\n(a) $\\text{cm/week}$, and\n(b) $\\text{cm/day}$.',
    steps: [
      {
        label: 'Part (a) · Divide growth by weeks',
        math: '\\text{Growth rate} = \\frac{56\\text{ cm}}{4\\text{ weeks}} = 14\\text{ cm/week}',
        note: 'Divide distance grown by time taken, keeping the compound unit $\\text{cm/week}$.',
      },
      {
        label: 'Convert denominator unit to days',
        math: '4\\text{ weeks} = 4 \\times 7\\text{ days} = 28\\text{ days}',
        note: 'Since $1\\text{ week} = 7\\text{ days}$, convert the time period before dividing.',
      },
      {
        label: 'Part (b) · Compute daily growth rate',
        math: '\\text{Growth rate} = \\frac{56\\text{ cm}}{28\\text{ days}} = 2\\text{ cm/day}',
        note: 'Quick check: $14\\text{ cm/week} \\div 7 = 2\\text{ cm/day}$.',
      },
    ],
    finalAnswer: '(a) $14\\text{ cm/week}$, (b) $2\\text{ cm/day}$',
    instantDrill: {
      problem:
        'A ship sails $216\\text{ km}$ in $6\\text{ hours}$. Find its speed in (a) $\\text{km/h}$ and (b) $\\text{km/min}$.',
      hint: 'Convert $6\\text{ h} = 6 \\times 60\\text{ min} = 360\\text{ min}$ for part (b).',
      steps: [
        '(a) $\\text{Speed} = \\dfrac{216\\text{ km}}{6\\text{ h}} = 36\\text{ km/h}$',
        '(b) $\\text{Speed} = \\dfrac{216\\text{ km}}{6 \\times 60\\text{ min}} = \\dfrac{216}{360}\\text{ km/min} = 0.6\\text{ km/min}$',
      ],
      answer: '(a) $36\\text{ km/h}$, (b) $0.6\\text{ km/min}$',
    },
  },
  {
    number: 2,
    title: '§8.2B–C Simplifying Fractional & Mixed-Unit Ratios',
    problem:
      'Simplify each ratio to its simplest integer form:\n(a) $\\dfrac{2}{5} : \\dfrac{1}{3}$\n(b) $300\\text{ m} : 0.2\\text{ km} : 175\\text{ m}$',
    steps: [
      {
        label: 'Part (a) · Multiply by denominator L.C.M.',
        math: '\\frac{2}{5} : \\frac{1}{3} = \\left(\\frac{2}{5} \\times 15\\right) : \\left(\\frac{1}{3} \\times 15\\right) = 6 : 5',
        note: 'The L.C.M. of $5$ and $3$ is $15$. Both terms are now coprime integers.',
      },
      {
        label: 'Part (b) · Express every term in metres',
        math: '300\\text{ m} : 0.2\\text{ km} : 175\\text{ m} = 300\\text{ m} : 200\\text{ m} : 175\\text{ m}',
        note: 'Convert $0.2\\text{ km} = 0.2 \\times 1\\,000\\text{ m} = 200\\text{ m}$ so all three units match.',
      },
      {
        label: 'Drop units & divide by H.C.F.',
        math: '300 : 200 : 175 = \\frac{300}{25} : \\frac{200}{25} : \\frac{175}{25} = 12 : 8 : 7',
        note: 'Cancel the identical unit $\\text{m}$ and divide each term by $\\operatorname{H.C.F.}(300, 200, 175) = 25$.',
      },
    ],
    finalAnswer: '(a) $6 : 5$, (b) $12 : 8 : 7$',
    instantDrill: {
      problem:
        'Simplify: (a) $1\\text{ h} : 45\\text{ min}$ and (b) $10\\text{ cm} : 75\\text{ mm} : 25\\text{ mm}$.',
      hint: 'Convert $1\\text{ h} = 60\\text{ min}$ and $10\\text{ cm} = 100\\text{ mm}$ before cancelling units.',
      steps: [
        '(a) $1\\text{ h} : 45\\text{ min} = 60\\text{ min} : 45\\text{ min} = 60 : 45 = 4 : 3$ (divide by $15$)',
        '(b) $10\\text{ cm} : 75\\text{ mm} : 25\\text{ mm} = 100 : 75 : 25 = 4 : 3 : 1$ (divide by $25$)',
      ],
      answer: '(a) $4 : 3$, (b) $4 : 3 : 1$',
    },
  },
  {
    number: 3,
    title: '§8.2C–D Three-Term Ratio Bridge & k-Method Sharing',
    problem:
      'There are $140$ students in a hall: $a$ S1 students, $b$ S2 students, and $c$ S3 students. Given $a : c = 5 : 4$ and $b : c = 2 : 3$, find:\n(a) $a : b : c$, and\n(b) the number of S2 students in the hall.',
    steps: [
      {
        label: 'Spot the common term c',
        math: 'a : c = 5 : 4, \\qquad c : b = 3 : 2',
        note: 'Rewrite $b : c = 2 : 3$ as $c : b = 3 : 2$ so the common term $c$ sits in the middle. $\\operatorname{L.C.M.}(4, 3) = 12$.',
      },
      {
        label: 'Part (a) · Scale both ratios & reorder',
        math: 'a : c = 15 : 12, \\quad c : b = 12 : 8 \\implies a : b : c = 15 : 8 : 12',
        note: 'Multiply $5:4$ by $3$ and $3:2$ by $4$, giving $a:c:b = 15:12:8$. Carefully swap back to $a:b:c$.',
      },
      {
        label: 'Part (b) · Set up the k-method equation',
        math: '15k + 8k + 12k = 140 \\implies 35k = 140 \\implies k = 4',
        note: 'Let $a = 15k$, $b = 8k$, and $c = 12k$ ($k \\neq 0$), then sum all parts to $140$.',
      },
      {
        label: 'Compute the number of S2 students',
        math: 'b = 8k = 8 \\times 4 = 32',
        note: 'Check: $a = 60$, $b = 32$, $c = 48$, giving $60 + 32 + 48 = 140$ students.',
      },
    ],
    finalAnswer: '(a) $15 : 8 : 12$, (b) $32$ S2 students',
    instantDrill: {
      problem:
        'There are $87$ balls in a bag: $x$ red, $y$ blue, and $z$ yellow. Given $x : y = 3 : 5$ and $z : y = 1 : 3$, find (a) $x : y : z$ and (b) the number of blue balls.',
      hint: 'Rewrite $z : y = 1 : 3$ as $y : z = 3 : 1$, then match $y$ to $\\operatorname{L.C.M.}(5, 3) = 15$.',
      steps: [
        '$x : y = 3 : 5 = 9 : 15$ and $y : z = 3 : 1 = 15 : 5 \\implies x : y : z = 9 : 15 : 5$',
        'Let $x = 9k, y = 15k, z = 5k$: $9k + 15k + 5k = 87 \\implies 29k = 87 \\implies k = 3$',
        'Number of blue balls $= 15(3) = 45$',
      ],
      answer: '(a) $9 : 15 : 5$, (b) $45$ blue balls',
    },
  },
  {
    number: 4,
    title: '§8.3B Map Scale & Distance Conversion',
    problem:
      'A regional map has a scale of $1 : 200\\,000$. If the distance between cities $A$ and $B$ on the map is $2.4\\text{ cm}$, find the actual distance between them in $\\text{km}$.',
    steps: [
      {
        label: 'Form the scale proportion',
        math: '\\frac{2.4\\text{ cm}}{x\\text{ cm}} = \\frac{1}{200\\,000}',
        note: 'Let $x\\text{ cm}$ be the actual distance so numerator and denominator share the same unit.',
      },
      {
        label: 'Cross-multiply to get actual cm',
        math: 'x = 2.4 \\times 200\\,000 = 480\\,000\\text{ cm}',
        note: 'Each centimetre on the map stands for $200\\,000\\text{ cm}$ on the ground.',
      },
      {
        label: 'Convert cm → m → km',
        math: '480\\,000\\text{ cm} = \\frac{480\\,000}{100 \\times 1\\,000}\\text{ km} = 4.8\\text{ km}',
        note: 'Divide by $100$ to reach $4\\,800\\text{ m}$, then by $1\\,000$ to reach $4.8\\text{ km}$ (total $\\div 100\\,000$).',
      },
    ],
    finalAnswer: '4.8\\text{ km}',
    instantDrill: {
      problem:
        'A map has a scale of $1 : 900\\,000$. If a railway measures $2\\text{ cm}$ on the map, what is its actual length in $\\text{km}$?',
      hint: 'Multiply $2\\text{ cm}$ by $900\\,000$, then divide by $100\\,000$ to convert $\\text{cm}$ directly into $\\text{km}$.',
      steps: [
        'Actual length $= 2 \\times 900\\,000\\text{ cm} = 1\\,800\\,000\\text{ cm}$',
        '$1\\,800\\,000\\text{ cm} = \\dfrac{1\\,800\\,000}{100\\,000}\\text{ km} = 18\\text{ km}$',
      ],
      answer: '18\\text{ km}',
    },
  },
  {
    number: 5,
    title: '§8.3C Direct Proportion with Unit Matching',
    problem:
      'A machine produces $90$ toy cars in $15\\text{ minutes}$. How many toy cars can it produce in $2\\text{ hours}$ at the same constant rate?',
    steps: [
      {
        label: 'Convert hours to minutes first',
        math: '2\\text{ hours} = 2 \\times 60\\text{ minutes} = 120\\text{ minutes}',
        note: 'Both time values must share the same unit before setting up a direct proportion.',
      },
      {
        label: 'Equate the constant ratios',
        math: '\\frac{90}{15} = \\frac{x}{120}',
        note: 'Let $x$ be the number of toy cars produced. More time means proportionally more cars ($x_1/y_1 = x_2/y_2$).',
      },
      {
        label: 'Cross-multiply & solve',
        math: '15x = 90 \\times 120 \\implies x = \\frac{10\\,800}{15} = 720',
        note: 'Sanity check: $120\\text{ min}$ is $8 \\times 15\\text{ min}$, so output is $8 \\times 90 = 720$ cars.',
      },
    ],
    finalAnswer: '$720$ toy cars',
    instantDrill: {
      problem:
        'If $500\\text{ g}$ of beef costs \\$80, find the price of $2.7\\text{ kg}$ of beef.',
      hint: 'Convert $2.7\\text{ kg} = 2\\,700\\text{ g}$ first, then equate $\\dfrac{500}{80} = \\dfrac{2\\,700}{x}$.',
      steps: [
        '$2.7\\text{ kg} = 2.7 \\times 1\\,000\\text{ g} = 2\\,700\\text{ g}$',
        '$\\dfrac{500}{80} = \\dfrac{2\\,700}{x} \\implies 500x = 2\\,700 \\times 80 = 216\\,000 \\implies x = 432$',
      ],
      answer: '\\$432',
    },
  },
  {
    number: 6,
    title: '§8.3D Inverse Proportion (Workers & Time)',
    problem:
      'It takes $40\\text{ minutes}$ for $4$ helpers to water a garden. Assuming all helpers work at the same rate, how many helpers are required to finish in $16\\text{ minutes}$?',
    steps: [
      {
        label: 'Identify inverse proportion',
        math: '\\text{Helpers} \\times \\text{Time} = \\text{Constant Workload}',
        note: 'To finish faster (less time), we need **more** helpers—so the product $x_1 y_1 = x_2 y_2$ stays fixed.',
      },
      {
        label: 'Equate the two products',
        math: '4 \\times 40 = x \\times 16',
        note: 'Let $x$ be the required number of helpers. The total job equals $160$ helper-minutes.',
      },
      {
        label: 'Solve for x',
        math: '16x = 160 \\implies x = \\frac{160}{16} = 10',
        note: 'Check: $10 \\times 16 = 160 = 4 \\times 40$. The workload invariant holds!',
      },
    ],
    finalAnswer: '$10$ helpers',
    instantDrill: {
      problem:
        'If $9$ workers take $24\\text{ days}$ to complete a job, how many **extra** days are taken by $8$ workers to complete the same job?',
      hint: 'Find the total days $n$ for $8$ workers via $9 \\times 24 = 8 \\times n$, then subtract $24$.',
      steps: [
        '$9 \\times 24 = 8 \\times n \\implies 8n = 216 \\implies n = 27\\text{ days}$',
        'Extra days needed $= 27 - 24 = 3\\text{ days}$',
      ],
      answer: '$3$ extra days',
    },
  },
];

export const COMMON_TRAPS: CommonTrapCardProps[] = [
  {
    title: 'Forgetting to Convert to the Same Unit in a Ratio',
    wrongLatex: '50\\text{ cm} : 2\\text{ m} = 50 : 2 = 25 : 1',
    wrongNote: 'Comparing raw numbers ignores that $1\\text{ m}$ is $100$ times longer than $1\\text{ cm}$.',
    rightLatex: '50\\text{ cm} : 2\\text{ m} = 50\\text{ cm} : 200\\text{ cm} = 1 : 4',
    rightNote: 'Convert both terms into the identical unit first, drop the units, then simplify.',
    why: 'A ratio is a dimensionless comparison of like quantities—units only cancel out when they match.',
  },
  {
    title: 'Putting Units on a Ratio (or Dropping Units on a Rate)',
    wrongLatex: '\\text{Ratio} = 3 : 5\\text{ cm}, \\qquad \\text{Speed} = 60',
    wrongNote: 'Attaching a unit to a ratio or omitting the compound unit of a rate loses easy exam marks.',
    rightLatex: '\\text{Ratio} = 3 : 5 \\text{ (no unit)}, \\quad \\text{Speed} = 60\\text{ km/h}',
    rightNote: 'Ratios NEVER have units; rates ALWAYS carry a compound unit like $\\text{km/h}$ or $\\text{m}^3/\\text{min}$.',
    why: 'Same units divide away ($\\text{cm}/\\text{cm} = 1$), whereas different kinds ($\\text{km}$ and $\\text{h}$) cannot cancel.',
  },
  {
    title: 'Using 1 km = 1,000 cm in Map Scale Conversions',
    wrongLatex: '2\\text{ cm} : 1\\text{ km} = 2 : 1\\,000 = 1 : 500',
    wrongNote: 'Skipping the metres step makes the scale off by a factor of $100$!',
    rightLatex: '2\\text{ cm} : 1\\text{ km} = 2 : (1\\,000 \\times 100) = 1 : 50\\,000',
    rightNote: 'Always make BOTH jumps: $1\\text{ km} = 1\\,000\\text{ m} = 100\\,000\\text{ cm}$ (five zeros).',
    why: 'Going from $\\text{km}$ directly to $\\text{cm}$ crosses two metric tiers: $\\times 1\\,000$ then $\\times 100$.',
  },
  {
    title: 'Mistaking y = 2x + 3 for Direct Proportion',
    wrongLatex: 'y = 2x + 3 \\implies y \\text{ is directly proportional to } x',
    wrongNote: 'Being a straight line is NOT enough! At $x = 1, y/x = 5$; at $x = 2, y/x = 3.5$.',
    rightLatex: 'y = kx \\text{ passes through } (0, 0) \\text{ and keeps } \\frac{y}{x} = k',
    rightNote: 'Direct proportion requires a line through the **origin** $(0, 0)$ with zero constant term.',
    why: 'The $+3$ intercept breaks scaling: doubling $x$ does not double $y$, so $y/x$ is not constant.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'ch8-q1',
    prompt: 'A high-speed train travels at $108\\text{ km/h}$. What is its speed in $\\text{m/s}$?',
    options: [
      '$18\\text{ m/s}$',
      '$30\\text{ m/s}$',
      '$36\\text{ m/s}$',
      '$388.8\\text{ m/s}$',
    ],
    correctIndex: 1,
    hint: 'Convert $1\\text{ km} = 1\\,000\\text{ m}$ and $1\\text{ h} = 3\\,600\\text{ s}$ (or divide $\\text{km/h}$ by $3.6$).',
    explanation:
      '$\\text{Speed} = \\dfrac{108 \\times 1\\,000\\text{ m}}{3\\,600\\text{ s}} = \\dfrac{108\\,000}{3\\,600}\\text{ m/s} = 30\\text{ m/s}$.',
  },
  {
    id: 'ch8-q2',
    prompt: 'Express $1.5\\text{ days} : 20\\text{ hours}$ in its simplest form.',
    options: [
      '$9 : 5$',
      '$3 : 40$',
      '$9 : 5\\text{ h}$',
      '$18 : 5$',
    ],
    correctIndex: 0,
    hint: 'Convert $1.5\\text{ days}$ into hours ($1\\text{ day} = 24\\text{ h}$), cancel units, then divide by the H.C.F.',
    explanation:
      '$1.5\\text{ days} = 1.5 \\times 24\\text{ h} = 36\\text{ h}$. Then $36\\text{ h} : 20\\text{ h} = 36 : 20 = 9 : 5$ (remember: ratios carry no unit!).',
  },
  {
    id: 'ch8-q3',
    prompt: 'If $a : b = 7 : 6$ and $b : c = 9 : 2$, find $a : b : c$.',
    options: [
      '$7 : 18 : 2$',
      '$14 : 18 : 4$',
      '$21 : 18 : 4$',
      '$63 : 54 : 12$',
    ],
    correctIndex: 2,
    hint: 'Scale both ratios so the common middle term $b$ becomes $\\operatorname{L.C.M.}(6, 9) = 18$.',
    explanation:
      '$a : b = 7 \\times 3 : 6 \\times 3 = 21 : 18$ and $b : c = 9 \\times 2 : 2 \\times 2 = 18 : 4$. Combining gives $a : b : c = 21 : 18 : 4$ (simplest form).',
  },
  {
    id: 'ch8-q4',
    prompt:
      'Rulers cost \\$9 each and pens cost \\$10 each. Jack buys rulers and pens in the ratio $1 : 3$ and pays \\$234 in total. How many pens does he buy?',
    options: ['$6$', '$12$', '$24$', '$18$'],
    correctIndex: 3,
    hint: 'Use the $k$-method: let Jack buy $k$ rulers and $3k$ pens, then solve $9k + 10(3k) = 234$.',
    explanation:
      'Let $k$ and $3k$ be the numbers of rulers and pens. Then $9(k) + 10(3k) = 234 \\implies 39k = 234 \\implies k = 6$. Therefore, he buys $3k = 3(6) = 18$ pens.',
  },
  {
    id: 'ch8-q5',
    prompt:
      'Let $a$ and $b$ be non-zero numbers. If $(a - b) : (3a - 2b) = 2 : 9$, find $a : b$.',
    options: ['$3 : 5$', '$5 : 3$', '$5 : 13$', '$13 : 5$'],
    correctIndex: 1,
    hint: 'Write the proportion as equal fractions and cross-multiply: $9(a - b) = 2(3a - 2b)$.',
    explanation:
      '$\\dfrac{a - b}{3a - 2b} = \\dfrac{2}{9} \\implies 9a - 9b = 6a - 4b \\implies 3a = 5b \\implies \\dfrac{a}{b} = \\dfrac{5}{3}$, so $a : b = 5 : 3$.',
  },
  {
    id: 'ch8-q6',
    prompt:
      'A river measures $5\\text{ cm}$ on a map and has an actual length of $1.25\\text{ km}$. Find the scale of the map in the form $1 : n$.',
    options: [
      '$1 : 250$',
      '$1 : 2\\,500$',
      '$1 : 25\\,000$',
      '$1 : 250\\,000$',
    ],
    correctIndex: 2,
    hint: 'Convert $1.25\\text{ km}$ into centimetres using $1\\text{ km} = 100\\,000\\text{ cm}$ before dividing by $5\\text{ cm}$.',
    explanation:
      '$1.25\\text{ km} = 1.25 \\times 1\\,000 \\times 100\\text{ cm} = 125\\,000\\text{ cm}$. Hence $\\text{Scale} = \\dfrac{5\\text{ cm}}{125\\,000\\text{ cm}} = \\dfrac{1}{25\\,000} = 1 : 25\\,000$.',
  },
  {
    id: 'ch8-q7',
    prompt:
      'It takes $9$ identical pumps $20\\text{ minutes}$ to empty a water tank. How many pumps are needed to empty the same tank in $12\\text{ minutes}$?',
    options: [
      '$15\\text{ pumps}$',
      '$5.4\\text{ pumps}$',
      '$12\\text{ pumps}$',
      '$17\\text{ pumps}$',
    ],
    correctIndex: 0,
    hint: 'Less time requires **more** pumps, so pumps and time are in **inverse proportion**: $x_1 y_1 = x_2 y_2$.',
    explanation:
      'By inverse proportion, $9 \\times 20 = x \\times 12 \\implies 12x = 180 \\implies x = 15$ pumps. (Note that $5.4$ comes from mistakenly using direct proportion!)',
  },
];
