import type {
  WorkedExampleCardProps,
  CommonTrapCardProps,
  QuizQuestion,
} from '../../components';

/* ==========================================================================
   Lab 1: Simultaneous Line Grapher Presets
   ========================================================================== */

export interface LineCoeffs {
  a: number;
  b: number;
  c: number;
}

export interface GrapherPreset {
  id: string;
  label: string;
  tag: string;
  description: string;
  l1: LineCoeffs;
  l2: LineCoeffs;
}

export const GRAPHER_PRESETS: GrapherPreset[] = [
  {
    id: 'ws-ex2',
    label: 'WS Example 2',
    tag: 'Unique · (2, −1)',
    description: 'Oxford WS 5A-9 Example 2: x + y = 1 and x + 2y = 0 (i.e. x = −2y) meet cleanly at (2, −1).',
    l1: { a: 1, b: 1, c: 1 },
    l2: { a: 1, b: 2, c: 0 },
  },
  {
    id: 'unique',
    label: 'Unique Solution',
    tag: 'Intersecting',
    description: 'Different slopes guarantee the two straight lines cross at exactly one point (2, 3).',
    l1: { a: 2, b: -1, c: 1 },
    l2: { a: 1, b: 1, c: 5 },
  },
  {
    id: 'parallel',
    label: 'No Solution',
    tag: 'Parallel',
    description: 'Identical slopes (1/2) with different y-intercepts (−1 vs 2) produce parallel lines that never intersect.',
    l1: { a: 1, b: -2, c: 2 },
    l2: { a: 1, b: -2, c: -4 },
  },
  {
    id: 'coincident',
    label: 'Infinitely Many',
    tag: 'Coincident',
    description: 'Equation (2) is exactly 2 × Equation (1): both represent the exact same straight line, sharing every point.',
    l1: { a: 1, b: -1, c: 2 },
    l2: { a: 2, b: -2, c: 4 },
  },
  {
    id: 'hv',
    label: 'Horizontal & Vertical',
    tag: 'WS 5A-6',
    description: 'Special lines y = 2 (horizontal) and x = −3 (vertical) meet at (−3, 2).',
    l1: { a: 0, b: 1, c: 2 },
    l2: { a: 1, b: 0, c: -3 },
  },
];

/* ==========================================================================
   Lab 2: Substitution vs. Elimination Studio Systems
   ========================================================================== */

export interface SolverStep {
  title: string;
  math: string;
  note: string;
}

export interface MethodComparisonSystem {
  id: string;
  shortLabel: string;
  wsSource: string;
  systemLatex: string;
  recommended: 'substitution' | 'elimination';
  winnerHeadline: string;
  winnerReason: string;
  solutionLatex: string;
  substitutionSpeed: string;
  eliminationSpeed: string;
  substitutionSteps: SolverStep[];
  eliminationSteps: SolverStep[];
}

export const METHOD_COMPARISON_SYSTEMS: MethodComparisonSystem[] = [
  {
    id: 'unit-coeff',
    shortLabel: '1. Unit Coefficient',
    wsSource: 'WS 5C-2 Example 2',
    systemLatex: '\\begin{cases} 4x + y = 7 & \\text{(1)} \\\\ 3x + 5y = 1 & \\text{(2)} \\end{cases}',
    recommended: 'substitution',
    winnerHeadline: 'Substitution is cleaner here',
    winnerReason:
      'Because $y$ in equation (1) already has coefficient $1$, making $y$ the subject ($y = 7 - 4x$) requires zero division and zero fractions.',
    solutionLatex: 'x = 2,\\quad y = -1',
    substitutionSpeed: 'Fast · No fractions',
    eliminationSpeed: 'Good · Needs 1 scale',
    substitutionSteps: [
      {
        title: 'Isolate the unit-coefficient unknown',
        math: '\\text{From (1), }\\; y = 7 - 4x \\quad \\cdots\\text{(3)}',
        note: 'Spotted $+1y$ in equation (1) — isolate $y$ immediately without creating fractions.',
      },
      {
        title: 'Substitute into the OTHER equation',
        math: '3x + 5(7 - 4x) = 1',
        note: 'Replace $y$ in (2) using brackets so the factor $5$ multiplies both $7$ and $-4x$.',
      },
      {
        title: 'Expand and solve for x',
        math: '3x + 35 - 20x = 1 \\implies -17x = -34 \\implies x = 2',
        note: 'Combine like terms: $3x - 20x = -17x$ and $1 - 35 = -34$.',
      },
      {
        title: 'Back-substitute into (3)',
        math: 'y = 7 - 4(2) = -1',
        note: 'Verify in both originals: $4(2) + (-1) = 7$ and $3(2) + 5(-1) = 1$. Both hold!',
      },
    ],
    eliminationSteps: [
      {
        title: 'Match the coefficients of y',
        math: '\\text{(1)} \\times 5:\\; 20x + 5y = 35 \\quad \\cdots\\text{(3)}',
        note: 'Multiply every term of (1) by $5$ so both equations contain $+5y$.',
      },
      {
        title: 'Subtract to eliminate y',
        math: '\\text{(3)} - \\text{(2)}:\\; (20x - 3x) = 35 - 1 \\implies 17x = 34',
        note: 'Same sign ($+5y$ and $+5y$) means subtract: $5y - 5y = 0$.',
      },
      {
        title: 'Solve for x',
        math: 'x = \\frac{34}{17} = 2',
        note: 'Clean integer result.',
      },
      {
        title: 'Substitute x = 2 into (1)',
        math: '4(2) + y = 7 \\implies 8 + y = 7 \\implies y = -1',
        note: 'Same solution: $x = 2, y = -1$. Takes one extra scaling step compared with substitution.',
      },
    ],
  },
  {
    id: 'matching-coeff',
    shortLabel: '2. Matching Terms',
    wsSource: 'WS 5C-6 Instant Drill 1',
    systemLatex: '\\begin{cases} 4x + 5y = 26 & \\text{(1)} \\\\ 4x - 3y = 10 & \\text{(2)} \\end{cases}',
    recommended: 'elimination',
    winnerHeadline: 'Elimination wins in one move',
    winnerReason:
      'Both equations already share $4x$! Subtracting $(1) - (2)$ wipes out $x$ immediately, whereas substitution forces fractions with denominator $4$.',
    solutionLatex: 'x = 4,\\quad y = 2',
    substitutionSpeed: 'Slower · Introduces /4',
    eliminationSpeed: 'Instant · Zero scaling',
    eliminationSteps: [
      {
        title: 'Spot matching 4x terms',
        math: '4x \\text{ in (1)} \\quad \\text{and} \\quad 4x \\text{ in (2)}',
        note: 'Equal in both magnitude and sign — no multiplication needed!',
      },
      {
        title: 'Subtract (1) − (2) carefully',
        math: '5y - (-3y) = 26 - 10 \\implies 8y = 16',
        note: 'Watch the double negative: $5y - (-3y) = 5y + 3y = 8y$ (NOT $2y$!).',
      },
      {
        title: 'Solve for y',
        math: 'y = 2',
        note: 'Dividing $16$ by $8$ gives $y = 2$ right away.',
      },
      {
        title: 'Substitute y = 2 into (1)',
        math: '4x + 5(2) = 26 \\implies 4x = 16 \\implies x = 4',
        note: 'Check in (2): $4(4) - 3(2) = 16 - 6 = 10$. Verified!',
      },
    ],
    substitutionSteps: [
      {
        title: 'Make x the subject of (1)',
        math: '4x = 26 - 5y \\implies x = \\frac{26 - 5y}{4} \\quad \\cdots\\text{(3)}',
        note: 'No coefficient is $\\pm 1$, so isolating $x$ introduces a fraction.',
      },
      {
        title: 'Substitute (3) into (2)',
        math: '4\\!\\left(\\frac{26 - 5y}{4}\\right) - 3y = 10',
        note: 'Here the factor $4$ cancels the denominator, though careless algebra risks sign errors.',
      },
      {
        title: 'Simplify and solve for y',
        math: '26 - 5y - 3y = 10 \\implies -8y = -16 \\implies y = 2',
        note: 'Combine $-5y - 3y = -8y$ and $10 - 26 = -16$.',
      },
      {
        title: 'Substitute y = 2 into (3)',
        math: 'x = \\frac{26 - 5(2)}{4} = \\frac{16}{4} = 4',
        note: 'Works, but fraction arithmetic makes it slower than direct elimination.',
      },
    ],
  },
  {
    id: 'lcm-scaling',
    shortLabel: '3. L.C.M. Scaling',
    wsSource: 'WS 5C-5 Reflection & 5C-8 Ex 3',
    systemLatex: '\\begin{cases} 4x + 21y + 18 = 0 & \\text{(1)} \\\\ 3x + 14y + 10 = 0 & \\text{(2)} \\end{cases}',
    recommended: 'elimination',
    winnerHeadline: 'Elimination avoids messy fractions',
    winnerReason:
      'Every coefficient is different from $\\pm 1$. Using $\\text{L.C.M.}(4, 3) = 12$ keeps every line in clean integers — the exact lesson from WS 5C-5!',
    solutionLatex: 'x = 6,\\quad y = -2',
    substitutionSpeed: 'Messy · Fractions',
    eliminationSpeed: 'Clean · All integers',
    eliminationSteps: [
      {
        title: 'Choose the smaller L.C.M.',
        math: '\\text{L.C.M.}(4, 3) = 12 \\; < \\; \\text{L.C.M.}(21, 14) = 42',
        note: 'Eliminating $x$ needs multipliers $3$ and $4$ — much simpler than scaling $y$.',
      },
      {
        title: 'Scale both equations to 12x',
        math: '\\begin{aligned} \\text{(1)}\\times 3:&\\; 12x + 63y + 54 = 0 \\;\\cdots\\text{(3)} \\\\ \\text{(2)}\\times 4:&\\; 12x + 56y + 40 = 0 \\;\\cdots\\text{(4)} \\end{aligned}',
        note: 'Multiply every single term on both sides (including the constant!).',
      },
      {
        title: 'Subtract (3) − (4) and solve',
        math: '7y + 14 = 0 \\implies 7y = -14 \\implies y = -2',
        note: '$63y - 56y = 7y$ and $54 - 40 = 14$. Completely fraction-free!',
      },
      {
        title: 'Back-substitute y = −2 into (2)',
        math: '3x + 14(-2) + 10 = 0 \\implies 3x - 18 = 0 \\implies x = 6',
        note: 'Verify in (1): $4(6) + 21(-2) + 18 = 24 - 42 + 18 = 0$. Exact!',
      },
    ],
    substitutionSteps: [
      {
        title: 'Make x the subject of (1)',
        math: 'x = \\frac{-21y - 18}{4} \\quad \\cdots\\text{(3)}',
        note: 'Immediately creates a fraction with denominator $4$.',
      },
      {
        title: 'Substitute (3) into (2)',
        math: '3\\!\\left(\\frac{-21y - 18}{4}\\right) + 14y + 10 = 0',
        note: '3 and 4 do not cancel — we must clear the denominator across every term.',
      },
      {
        title: 'Multiply through by 4 and solve',
        math: '-63y - 54 + 56y + 40 = 0 \\implies -7y = 14 \\implies y = -2',
        note: 'Easy to drop a sign or forget to multiply $14y$ and $10$ by $4$.',
      },
      {
        title: 'Substitute y = −2 into (3)',
        math: 'x = \\frac{-21(-2) - 18}{4} = \\frac{42 - 18}{4} = 6',
        note: 'Gives the same solution, but with extra fraction hassle.',
      },
    ],
  },
  {
    id: 'special-none',
    shortLabel: '4. Special Case',
    wsSource: 'WS 5C-10 Example 4',
    systemLatex: '\\begin{cases} x - 3y = 4 & \\text{(1)} \\\\ x - 3y = 5 & \\text{(2)} \\end{cases}',
    recommended: 'elimination',
    winnerHeadline: 'Instant contradiction by Elimination',
    winnerReason:
      'Both methods expose the impossible equality ($0 = 1$ or $4 = 5$), proving the two lines are parallel and never intersect.',
    solutionLatex: '\\text{No solutions (parallel lines)}',
    substitutionSpeed: 'Fast · Shows 4 = 5',
    eliminationSpeed: '1-line · Shows 0 = 1',
    eliminationSteps: [
      {
        title: 'Compare left-hand sides',
        math: '\\text{Both (1) and (2) have }\\; x - 3y',
        note: 'The coefficients of $x$ and $y$ are identical, yet the right-hand constants differ ($4 \\neq 5$).',
      },
      {
        title: 'Subtract (2) − (1)',
        math: '(x - 3y) - (x - 3y) = 5 - 4 \\implies 0 = 1',
        note: 'Both unknowns disappear at once!',
      },
      {
        title: 'Interpret the contradiction',
        math: '\\because \\text{ “}0 = 1\\text{” is not valid}',
        note: 'No pair $(x, y)$ can ever make $0 = 1$ true.',
      },
      {
        title: 'Conclude',
        math: '\\therefore \\text{The simultaneous equations have no solutions.}',
        note: 'Geometrically, the lines $x - 3y = 4$ and $x - 3y = 5$ are parallel.',
      },
    ],
    substitutionSteps: [
      {
        title: 'Make x the subject of (1)',
        math: '\\text{From (1), }\\; x = 4 + 3y \\quad \\cdots\\text{(3)}',
        note: 'Clean isolation since $x$ has coefficient $1$.',
      },
      {
        title: 'Substitute (3) into (2)',
        math: '(4 + 3y) - 3y = 5',
        note: 'Notice $+3y$ and $-3y$ cancel completely.',
      },
      {
        title: 'Simplify',
        math: '4 = 5',
        note: 'A false numerical statement (contradiction) appears.',
      },
      {
        title: 'Conclude',
        math: '\\therefore \\text{No solutions exist.}',
        note: 'Both algebraic methods always agree on special cases!',
      },
    ],
  },
];

/* ==========================================================================
   6 Authentic Worked Examples + Paired Instant Drills (Verified vs WS_sol.pdf)
   ========================================================================== */

export const CH5_WORKED_EXAMPLES: WorkedExampleCardProps[] = [
  {
    number: 1,
    title: '§5.1B · Testing Points & Finding Missing Coordinates',
    problem:
      'The straight-line graph of $x + 3y = 5$ passes through a point $P$ whose $x$-coordinate is $2$.\n(a) Find the $y$-coordinate of $P$.\n(b) Determine whether $A(-7, 4)$ and $B(10, -6)$ lie on the graph of $x + 3y = 5$.',
    steps: [
      {
        label: 'Part (a) · Substitute x = 2',
        math: '2 + 3y = 5 \\implies 3y = 3 \\implies y = 1',
        note: 'Because $P$ lies on the graph, its coordinates must satisfy $x + 3y = 5$. So $P = (2, 1)$.',
      },
      {
        label: 'Part (b)(i) · Check A(−7, 4)',
        math: '\\text{L.H.S.} = (-7) + 3(4) = -7 + 12 = 5 = \\text{R.H.S.}',
        note: 'Since $\\text{L.H.S.} = \\text{R.H.S.}$, $(-7, 4)$ satisfies the equation, so $A(-7, 4)$ **lies on** the graph.',
      },
      {
        label: 'Part (b)(ii) · Check B(10, −6)',
        math: '\\text{L.H.S.} = 10 + 3(-6) = 10 - 18 = -8 \\neq 5',
        note: 'Since $\\text{L.H.S.} \\neq \\text{R.H.S.}$, $B(10, -6)$ **does not lie** on the graph.',
      },
    ],
    finalAnswer: '(a) $y = 1$; (b)(i) $A(-7, 4)$ lies on the graph; (b)(ii) $B(10, -6)$ does not lie on the graph.',
    instantDrill: {
      problem:
        '**WS 5A-7 Test Yourself Q7:** The graph of $3x - 2y = a$ cuts the $y$-axis at $P(0, 4)$, where $a$ is a constant.\n(a) Find the value of $a$.\n(b) If the graph cuts the $x$-axis at a point $Q$, find the coordinates of $Q$.',
      hint: 'Substitute $(0, 4)$ to find $a$. For the $x$-intercept $Q$, remember every point on the $x$-axis has $y = 0$!',
      steps: [
        'Substitute $x = 0, y = 4$ into $3x - 2y = a$: $3(0) - 2(4) = a \\implies a = -8$.',
        'Now the equation is $3x - 2y = -8$. Since $Q$ lies on the $x$-axis, its $y$-coordinate is $0$.',
        'Substitute $y = 0$: $3x - 2(0) = -8 \\implies 3x = -8 \\implies x = -\\dfrac{8}{3}$.',
      ],
      answer: '(a) $a = -8$; (b) $Q\\!\\left(-\\dfrac{8}{3},\\, 0\\right)$',
    },
  },
  {
    number: 2,
    title: '§5.2 · Solving Simultaneously by the Graphical Method',
    problem:
      'Solve the simultaneous equations $$\\begin{cases} x + y = 1 \\\\ x = -2y \\end{cases}$$ graphically.',
    steps: [
      {
        label: 'Build a 3-point table for x + y = 1',
        math: 'x = -1, 0, 1 \\implies y = 2, 1, 0 \\quad \\text{giving } (-1, 2),\\; (0, 1),\\; (1, 0)',
        note: 'Three points ensure our straight line is accurate; we can also see $(2, -1)$ sits right on the same line.',
      },
      {
        label: 'Build a 3-point table for x = −2y',
        math: 'y = 1, 0, -1 \\implies x = -2, 0, 2 \\quad \\text{giving } (-2, 1),\\; (0, 0),\\; (2, -1)',
        note: 'Picking clean $y$-values avoids fractions because $x$ is already the subject.',
      },
      {
        label: 'Plot both lines & read the intersection',
        math: '\\text{Point of intersection} = (2, -1)',
        note: 'Draw both straight lines on the same Cartesian plane and label them. They cross at $(2, -1)$ — verify in the Live Line Grapher preset **WS Example 2** above!',
      },
    ],
    finalAnswer: 'x = 2,\\; y = -1',
    instantDrill: {
      problem:
        '**WS 5A-9 Instant Drill 2:** Solve $$\\begin{cases} x = 2 - y \\\\ 2y = x + 1 \\end{cases}$$ graphically.',
      hint: 'Pick clean values like $x = -2, 0, 2$ for $x = 2 - y$ and odd $x = -1, 1, 3$ for $2y = x + 1$ so $y$ stays an integer.',
      steps: [
        'For $x = 2 - y$: points $(-2, 4),\\; (0, 2),\\; (2, 0)$ (also passes through $(1, 1)$).',
        'For $2y = x + 1$: points $(-1, 0),\\; (1, 1),\\; (3, 2)$.',
        'Both straight lines intersect at the point $(1, 1)$.',
      ],
      answer: 'x = 1,\\; y = 1',
    },
  },
  {
    number: 3,
    title: '§5.3A · Method of Substitution (Unit Coefficient)',
    problem:
      'Solve $$\\begin{cases} 4x + y = 7 & \\cdots\\text{(1)} \\\\ 3x + 5y = 1 & \\cdots\\text{(2)} \\end{cases}$$ by the method of substitution.',
    steps: [
      {
        label: 'Make y the subject of (1)',
        math: 'y = 7 - 4x \\quad \\cdots\\text{(3)}',
        note: 'Choose $y$ in (1) because its coefficient is $1$ — zero fractions needed.',
      },
      {
        label: 'Substitute (3) into (2)',
        math: '3x + 5(7 - 4x) = 1',
        note: 'Always substitute into the **other** equation, wrapped in parentheses.',
      },
      {
        label: 'Solve the single-unknown equation',
        math: '3x + 35 - 20x = 1 \\implies -17x = -34 \\implies x = 2',
        note: 'Expand $5(7 - 4x) = 35 - 20x$, collect $x$-terms on the left and constants on the right.',
      },
      {
        label: 'Back-substitute x = 2 into (3)',
        math: 'y = 7 - 4(2) = -1',
        note: 'Quick mental check: $4(2) + (-1) = 7$ ✓ and $3(2) + 5(-1) = 1$ ✓.',
      },
    ],
    finalAnswer: 'x = 2,\\; y = -1',
    instantDrill: {
      problem:
        '**WS 5C-3 Instant Drill 3 (Chained Form):** Solve $5x + 2y = \\dfrac{x}{2} + y - 4 = 0$ by the method of substitution.',
      hint: 'Rewrite $A = B = 0$ as two separate equations: $5x + 2y = 0$ and $\\dfrac{x}{2} + y - 4 = 0$, then make $y$ the subject of equation (2)!',
      steps: [
        'Rewrite as $\\begin{cases} 5x + 2y = 0 & \\text{(1)} \\\\ \\frac{x}{2} + y - 4 = 0 & \\text{(2)} \\end{cases}$.',
        'From (2), $y = 4 - \\dfrac{x}{2}$ (3).',
        'Substitute (3) into (1): $5x + 2\\!\\left(4 - \\dfrac{x}{2}\\right) = 0 \\implies 5x + 8 - x = 0 \\implies 4x = -8 \\implies x = -2$.',
        'Substitute $x = -2$ into (3): $y = 4 - \\dfrac{-2}{2} = 4 + 1 = 5$.',
      ],
      answer: 'x = -2,\\; y = 5',
    },
  },
  {
    number: 4,
    title: '§5.3B · Method of Elimination (L.C.M. Scaling)',
    problem:
      'Solve $$\\begin{cases} 4x + 21y + 18 = 0 & \\cdots\\text{(1)} \\\\ 3x + 14y + 10 = 0 & \\cdots\\text{(2)} \\end{cases}$$ by the method of elimination.',
    steps: [
      {
        label: 'Choose which unknown to eliminate',
        math: '\\text{L.C.M.}(4, 3) = 12 \\quad \\text{vs.} \\quad \\text{L.C.M.}(21, 14) = 42',
        note: 'Eliminating $x$ uses much smaller numbers ($\\times 3$ and $\\times 4$).',
      },
      {
        label: 'Scale both equations',
        math: '\\begin{aligned} \\text{(1)}\\times 3:&\\; 12x + 63y + 54 = 0 \\;\\cdots\\text{(3)} \\\\ \\text{(2)}\\times 4:&\\; 12x + 56y + 40 = 0 \\;\\cdots\\text{(4)} \\end{aligned}',
        note: 'Both equations now share $+12x$ with identical magnitude and sign.',
      },
      {
        label: 'Subtract (3) − (4) to eliminate x',
        math: '(63y - 56y) + (54 - 40) = 0 \\implies 7y + 14 = 0 \\implies y = -2',
        note: 'Same sign $\\implies$ subtract every corresponding term.',
      },
      {
        label: 'Substitute y = −2 into (2)',
        math: '3x + 14(-2) + 10 = 0 \\implies 3x - 18 = 0 \\implies x = 6',
        note: 'Check in (1): $4(6) + 21(-2) + 18 = 24 - 42 + 18 = 0$ ✓.',
      },
    ],
    finalAnswer: 'x = 6,\\; y = -2',
    instantDrill: {
      problem:
        '**WS 5C-7 Instant Drill 2:** Solve $$\\begin{cases} 2x - y = 13 & \\cdots\\text{(1)} \\\\ 3x + 4y = 3 & \\cdots\\text{(2)} \\end{cases}$$ by the method of elimination.',
      hint: 'Multiply (1) by $4$ so the $y$-terms become $-4y$ and $+4y$ (opposite signs), then **add** the equations!',
      steps: [
        '$(1) \\times 4$: $8x - 4y = 52$ (3).',
        'Opposite signs on $y$ ($-4y$ and $+4y$), so add $(2) + (3)$: $11x = 55 \\implies x = 5$.',
        'Substitute $x = 5$ into (1): $2(5) - y = 13 \\implies 10 - y = 13 \\implies y = -3$.',
      ],
      answer: 'x = 5,\\; y = -3',
    },
  },
  {
    number: 5,
    title: '§5.3C · Special Cases (Identities & Contradictions)',
    problem:
      'Solve the simultaneous equations $$\\begin{cases} 5x - 7y - 3 = 0 & \\cdots\\text{(1)} \\\\ 10x = 14y + 6 & \\cdots\\text{(2)} \\end{cases}$$',
    steps: [
      {
        label: 'Multiply (1) by 2 to align coefficients',
        math: '\\text{(1)}\\times 2:\\; 10x - 14y - 6 = 0 \\implies 10x = 14y + 6 \\quad \\cdots\\text{(3)}',
        note: 'Rearranging $(3)$ immediately reveals it is identical to equation $(2)$.',
      },
      {
        label: 'Subtract (2) − (3)',
        math: '0 = 0',
        note: 'Both $x$ and $y$ vanish, leaving an **identity** that is true for every value of $y$.',
      },
      {
        label: 'State the conclusion clearly',
        math: '\\therefore \\text{The simultaneous equations have infinitely many solutions (more than one solution).}',
        note: 'Geometrically, both equations draw the exact same straight line (coincident lines).',
      },
    ],
    finalAnswer: 'Infinitely many solutions (more than one solution)',
    instantDrill: {
      problem:
        '**WS 5C-12 UT Corner Q1:** How many solutions do the simultaneous equations $$\\begin{cases} 2x - y = 6 & \\cdots\\text{(1)} \\\\ \\dfrac{y}{4} = \\dfrac{x}{2} + 3 & \\cdots\\text{(2)} \\end{cases}$$ have?',
      hint: 'Clear the fractions in equation (2) by multiplying both sides by $4$, then rearrange into $ax + by = c$ form and compare with (1).',
      steps: [
        'Multiply (2) by $4$: $y = 2x + 12 \\implies 2x - y = -12$ (3).',
        'Subtract $(1) - (3)$: $(2x - y) - (2x - y) = 6 - (-12) \\implies 0 = 18$.',
        'Since $0 = 18$ is a contradiction (never true), the lines are parallel and never intersect.',
      ],
      answer: 'No solutions (parallel lines)',
    },
  },
  {
    number: 6,
    title: '§5.4 · Word Problem Application (Forming & Solving a System)',
    problem:
      '**WS 5E Exercise Q3:** In a zoo enclosure, there are $25$ peacocks and horses altogether. If they have $80$ legs in total, find the number of peacocks and the number of horses.',
    steps: [
      {
        label: 'Define two clear unknowns',
        math: '\\text{Let } x = \\text{number of peacocks}, \\quad y = \\text{number of horses}',
        note: 'Each peacock has $2$ legs and each horse has $4$ legs.',
      },
      {
        label: 'Translate both conditions into equations',
        math: '\\begin{cases} x + y = 25 & \\cdots\\text{(1)} \\\\ 2x + 4y = 80 & \\cdots\\text{(2)} \\end{cases}',
        note: 'Equation (1) counts total heads/animals; equation (2) counts total legs.',
      },
      {
        label: 'Eliminate x',
        math: '\\begin{aligned} \\text{(1)}\\times 2:&\\; 2x + 2y = 50 \\;\\cdots\\text{(3)} \\\\ \\text{(2)} - \\text{(3)}:&\\; 2y = 30 \\implies y = 15 \\end{aligned}',
        note: 'Multiplying (1) by $2$ matches $2x$ cleanly.',
      },
      {
        label: 'Find x & check against the story',
        math: 'x + 15 = 25 \\implies x = 10',
        note: 'Check: $10 + 15 = 25$ animals ✓ and $2(10) + 4(15) = 20 + 60 = 80$ legs ✓.',
      },
    ],
    finalAnswer: '10 peacocks and 15 horses',
    instantDrill: {
      problem:
        '**WS 5E Instant Drill 3:** Ben has some \\$5 coins and \\$10 coins with a total value of \\$80. He has $4$ more \\$5 coins than \\$10 coins. Find the number of \\$5 coins he has.',
      hint: 'Let $x$ be the number of \\$5 coins and $y$ be the number of \\$10 coins. Set up one equation for total value ($5x + 10y = 80$) and one for the difference ($x - y = 4$).',
      steps: [
        'Set up $\\begin{cases} 5x + 10y = 80 & \\text{(1)} \\\\ x - y = 4 & \\text{(2)} \\end{cases}$.',
        '$(2) \\times 10$: $10x - 10y = 40$ (3).',
        'Add $(1) + (3)$: $15x = 120 \\implies x = 8$ (and $y = 4$). Check: $5(8) + 10(4) = 80$ ✓.',
      ],
      answer: '8 five-dollar coins',
    },
  },
];

/* ==========================================================================
   4 Classic Ch. 5 Common Traps
   ========================================================================== */

export const CH5_COMMON_TRAPS: CommonTrapCardProps[] = [
  {
    title: '1. Sign Flip Error When Subtracting Negative Terms in Elimination',
    wrongLatex: '(4x + 5y = 26) - (4x - 3y = 10) \\implies 2y = 16',
    wrongNote: 'Mistakenly computed $5y - 3y = 2y$, forgetting the minus sign already in front of $3y$!',
    rightLatex: '(4x + 5y = 26) - (4x - 3y = 10) \\implies 5y - (-3y) = 16 \\implies 8y = 16',
    rightNote: 'Subtracting a negative term adds its magnitude: $5y - (-3y) = 5y + 3y = 8y$, giving $y = 2$.',
    why: 'Write brackets around the subtracted term — $a - (-b) = a + b$ — or mentally flip every sign of equation (2) before adding!',
  },
  {
    title: '2. Substituting an Equation Back Into ITSELF',
    wrongLatex: '\\text{From (1) } y = 7 - 4x \\xrightarrow{\\text{sub into (1)}} 4x + (7 - 4x) = 7 \\implies 7 = 7',
    wrongNote: 'Plugging (3) back into the same equation (1) always cancels everything to $7 = 7$, fooling you into thinking there are infinitely many solutions!',
    rightLatex: '\\text{From (1) } y = 7 - 4x \\xrightarrow{\\text{sub into (2)}} 3x + 5(7 - 4x) = 1 \\implies x = 2',
    rightNote: 'Substituting into the **other** equation (2) combines both constraints and unlocks the true solution $x = 2, y = -1$.',
    why: 'A rearranged equation carries the exact same information as its parent — you must cross over to the other equation to eliminate an unknown.',
  },
  {
    title: '3. Mixing Up “0 = 0” (Infinitely Many) vs. “0 = 5” (No Solution)',
    wrongLatex: '0 = 5 \\;\\text{“means infinitely many solutions”} \\quad \\text{or} \\quad 0 = 0 \\;\\text{“means } x=0, y=0\\text{”}',
    wrongNote: 'Both equations lose their variables, so students often swap the two special-case conclusions.',
    rightLatex: '0 = 0 \\;(\\text{always true}) \\Rightarrow \\text{Infinitely many} \\quad | \\quad 0 = 5 \\;(\\text{never true}) \\Rightarrow \\text{No solutions}',
    rightNote: 'Ask one simple question: **Is this statement true or false?** Always true = coincident lines; impossible = parallel lines.',
    why: 'Never confuse $0 = 0$ with the single point $(0, 0)$! When $(0, 0)$ is a unique solution, algebra produces $x = 0$ and $y = 0$, not $0 = 0$.',
  },
  {
    title: '4. Checking Only ONE Equation (or Swapping x and y Order)',
    wrongLatex: '\\text{Check } (4, 1) \\text{ in } x + y = 5:\\; 4 + 1 = 5 \\;\\checkmark \\;\\Rightarrow \\text{“Solved!”}',
    wrongNote: 'In the system $x + y = 5$ and $x - y = -3$, the pair $(4, 1)$ satisfies equation (1) ONLY — it fails equation (2) since $4 - 1 = 3 \\neq -3$!',
    rightLatex: '\\text{Check } (1, 4) \\text{ in BOTH: }\\; 1 + 4 = 5 \\;\\checkmark \\quad \\text{and} \\quad 1 - 4 = -3 \\;\\checkmark',
    rightNote: 'Ordered pairs ALWAYS put $x$ first and $y$ second: $(x, y) = (1, 4)$, and it must satisfy **both** equations simultaneously.',
    why: 'Spend 5 seconds plugging your final $(x, y)$ into BOTH original equations — it catches 100% of arithmetic and swapped-coordinate slips.',
  },
];

/* ==========================================================================
   7 Practice Quiz Questions (Every Answer Double-Verified)
   ========================================================================== */

export const CH5_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'ch5-q1',
    prompt:
      'Which of the following is a **linear equation in two unknowns** that has $(2, -1)$ as one of its solutions?',
    options: [
      '$2x - 3y = 7$',
      '$x^2 + y = 3$',
      '$xy = -2$',
      '$2x + 3y = 7$',
    ],
    correctIndex: 0,
    hint: 'Check BOTH rules: every term must have degree at most $1$ (no $x^2$ or $xy$), AND substituting $x = 2, y = -1$ must give $\\text{L.H.S.} = \\text{R.H.S.}$',
    explanation:
      '$2x - 3y = 7$ has two unknowns ($x, y$) with highest degree $1$, and $2(2) - 3(-1) = 4 + 3 = 7$. Both $x^2 + y = 3$ and $xy = -2$ have degree $2$ (non-linear), while $2(2) + 3(-1) = 1 \\neq 7$.',
  },
  {
    id: 'ch5-q2',
    prompt:
      'The graph of $3x - 2y = a$ cuts the $y$-axis at $P(0, 4)$, where $a$ is a constant. What are the coordinates of the point $Q$ where the graph cuts the $x$-axis?',
    options: [
      '$\\left(0,\\, -\\dfrac{8}{3}\\right)$',
      '$\\left(-\\dfrac{8}{3},\\, 0\\right)$',
      '$\\left(\\dfrac{8}{3},\\, 0\\right)$',
      '$(-8,\\, 0)$',
    ],
    correctIndex: 1,
    hint: 'First substitute $x = 0, y = 4$ to find $a$. Then set $y = 0$ (since $Q$ lies on the $x$-axis) and solve for $x$.',
    explanation:
      'Substituting $(0, 4)$ gives $3(0) - 2(4) = a \\implies a = -8$, so the equation is $3x - 2y = -8$. On the $x$-axis, $y = 0 \\implies 3x = -8 \\implies x = -\\dfrac{8}{3}$, giving $Q\\!\\left(-\\dfrac{8}{3},\\, 0\\right)$.',
  },
  {
    id: 'ch5-q3',
    prompt:
      'From a graph, the straight lines $2x + 5y = 15$ and $3x - 2y = -6$ intersect at $(0, 3)$. What is the solution of $$\\begin{cases} 4x + 10y = 30 \\\\ 9x - 6y = -18 \\end{cases}$$',
    options: [
      '$x = 0,\\; y = 6$',
      '$x = 0,\\; y = 9$',
      '$x = 0,\\; y = 3$',
      'Infinitely many solutions',
    ],
    correctIndex: 2,
    hint: 'Compare the new equations with the original pair: what happens when you divide the first equation by $2$ and the second equation by $3$?',
    explanation:
      'Dividing $4x + 10y = 30$ by $2$ gives $2x + 5y = 15$, and dividing $9x - 6y = -18$ by $3$ gives $3x - 2y = -6$. Scaling an equation by a non-zero constant represents the exact same line, so the intersection stays $(0, 3)$: $x = 0, y = 3$.',
  },
  {
    id: 'ch5-q4',
    prompt:
      'Solve the simultaneous equations $$\\begin{cases} x + 3y = -8 \\\\ 3x - 2y = 9 \\end{cases}$$',
    options: [
      '$x = 1,\\; y = -3$',
      '$x = -1,\\; y = 3$',
      '$x = -3,\\; y = 1$',
      '$x = 5,\\; y = 3$',
    ],
    correctIndex: 0,
    hint: 'From equation (1), make $x$ the subject: $x = -8 - 3y$, then substitute into $3x - 2y = 9$.',
    explanation:
      'From (1), $x = -8 - 3y$. Substituting into (2): $3(-8 - 3y) - 2y = 9 \\implies -24 - 11y = 9 \\implies -11y = 33 \\implies y = -3$. Then $x = -8 - 3(-3) = 1$. Check: $1 + 3(-3) = -8$ ✓ and $3(1) - 2(-3) = 9$ ✓.',
  },
  {
    id: 'ch5-q5',
    prompt:
      'When solving $$\\begin{cases} 4x + 5y = 26 & \\cdots\\text{(1)} \\\\ 4x - 3y = 10 & \\cdots\\text{(2)} \\end{cases}$$ by elimination, what result comes from $(1) - (2)$, and what is the solution?',
    options: [
      '$2y = 16 \\;\\Rightarrow\\; x = -3.5,\\; y = 8$',
      '$8y = 36 \\;\\Rightarrow\\; x = 0.875,\\; y = 4.5$',
      '$8y = 16 \\;\\Rightarrow\\; x = 2,\\; y = 4$',
      '$8y = 16 \\;\\Rightarrow\\; x = 4,\\; y = 2$',
    ],
    correctIndex: 3,
    hint: 'Carefully subtract the $y$-terms: $5y - (-3y)$, and subtract the constants: $26 - 10$.',
    explanation:
      '$(1) - (2)$ gives $(4x - 4x) + (5y - (-3y)) = 26 - 10 \\implies 8y = 16 \\implies y = 2$. Substituting $y = 2$ into (1) gives $4x + 10 = 26 \\implies 4x = 16 \\implies x = 4$.',
  },
  {
    id: 'ch5-q6',
    prompt:
      'How many solutions does the system $$\\begin{cases} -3x + 2y = 18 \\\\ \\dfrac{y}{3} - 4 = \\dfrac{x}{2} \\end{cases}$$ have?',
    options: [
      'Exactly one unique solution',
      'No solutions (parallel lines)',
      'Infinitely many solutions (coincident lines)',
      'Exactly two solutions',
    ],
    correctIndex: 1,
    hint: 'Multiply the second equation by $6$ to clear the denominators $3$ and $2$, then write it in the form $-3x + 2y = c$.',
    explanation:
      'Multiplying $\\dfrac{y}{3} - 4 = \\dfrac{x}{2}$ by $6$ yields $2y - 24 = 3x$, which rearranges to $-3x + 2y = 24$. Comparing with $-3x + 2y = 18$, subtracting gives $0 = 6$ (a contradiction). The lines are parallel, so there are **no solutions**.',
  },
  {
    id: 'ch5-q7',
    prompt:
      'Five years ago, Zoe’s age was $3$ times Victor’s age. Seven years from now, the sum of their ages will be $48$. What is Zoe’s present age?',
    options: [
      '$11$',
      '$18$',
      '$23$',
      '$28$',
    ],
    correctIndex: 2,
    hint: 'Let $x$ and $y$ be the present ages of Zoe and Victor. Set up $x - 5 = 3(y - 5)$ and $(x + 7) + (y + 7) = 48$.',
    explanation:
      'From $x - 5 = 3(y - 5)$ we get $x - 3y = -10$ (1). From $(x + 7) + (y + 7) = 48$ we get $x + y = 34$ (2). Subtracting $(2) - (1)$ gives $4y = 44 \\implies y = 11$, so Zoe’s present age is $x = 34 - 11 = 23$. (Check: 5 years ago, $18 = 3 \\times 6$ ✓; 7 years later, $30 + 18 = 48$ ✓.)',
  },
];
