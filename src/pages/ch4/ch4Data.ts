import type { QuizQuestion, WorkedExampleCardProps, CommonTrapCardProps } from '../../components';

/* ==========================================================================
   Chapter 4 Data — Verified against Oxford Book 2A Lesson Worksheets 4A–4D
   ========================================================================== */

export interface FormulaItem {
  badge: string;
  title: string;
  formula: string;
  explanation: string;
  example: string;
}

export const simplifyFormulaCards: FormulaItem[] = [
  {
    badge: '§4.1A · Definition',
    title: 'Algebraic Fraction',
    formula: '\\dfrac{A}{B} \\quad (B \\text{ has variable(s) and } B \\neq 0)',
    explanation:
      'When $A$ and $B$ are polynomials and the denominator $B$ contains at least one variable with $B \\neq 0$, $\\frac{A}{B}$ is an algebraic fraction.',
    example: '\\dfrac{1}{x},\\; \\dfrac{3y}{y+1},\\; \\dfrac{n-1}{mn^2}',
  },
  {
    badge: '§4.1A · Golden Rule',
    title: 'Factorize First, Then Cancel',
    formula: '\\dfrac{k \\cdot A}{k \\cdot B} = \\dfrac{A}{B} \\quad (k \\neq 0)',
    explanation:
      'Reduce an algebraic fraction by dividing numerator and denominator by **common factors** — never cancel individual terms connected by $+$ or $-$.',
    example: '\\dfrac{10a - 20b}{8y(a - 2b)} = \\dfrac{10(a - 2b)}{8y(a - 2b)} = \\dfrac{5}{4y}',
  },
  {
    badge: '§4.1A · Key Trick',
    title: 'The Sign-Flip Rule',
    formula: 'b - a = -(a - b) \\implies \\dfrac{a - b}{b - a} = -1',
    explanation:
      'Whenever two linear factors have opposite signs, pull out $-1$ from one bracket so the factors match identically before cancelling.',
    example: '\\dfrac{2x^2 - x}{5y(1 - 2x)} = \\dfrac{x(2x - 1)}{-5y(2x - 1)} = -\\dfrac{x}{5y}',
  },
  {
    badge: '§4.1A · Level 2',
    title: 'Factorize by Grouping',
    formula: '\\dfrac{ax + ay + bx + by}{5(x + y)} = \\dfrac{(a + b)(x + y)}{5(x + y)} = \\dfrac{a + b}{5}',
    explanation:
      'For 4-term numerators or denominators, group terms in pairs to extract a shared binomial factor before cancelling.',
    example: '\\dfrac{xy + 3x - 3y - 9}{x(y + 3)} = \\dfrac{(y + 3)(x - 3)}{x(y + 3)} = \\dfrac{x - 3}{x}',
  },
];

export const operationsFormulaCards: FormulaItem[] = [
  {
    badge: '§4.1B · Multiply',
    title: 'Multiplication of Fractions',
    formula: '\\dfrac{A}{B} \\times \\dfrac{C}{D} = \\dfrac{AC}{BD}',
    explanation:
      'Factorize every numerator and denominator first, cancel any shared factors across top and bottom, then multiply what remains.',
    example: '\\dfrac{a}{8b} \\times \\dfrac{2b}{a} = \\dfrac{1}{4}',
  },
  {
    badge: '§4.1B · Divide',
    title: 'Division (Keep · Change · Flip)',
    formula: '\\dfrac{A}{B} \\div \\dfrac{C}{D} = \\dfrac{A}{B} \\times \\dfrac{D}{C}',
    explanation:
      'Convert division into multiplication by taking the reciprocal of the divisor. Never cross-cancel before flipping!',
    example: '\\dfrac{9}{xy} \\div \\dfrac{3y}{x^2} = \\dfrac{9}{xy} \\times \\dfrac{x^2}{3y} = \\dfrac{3x}{y^2}',
  },
  {
    badge: '§4.1B · Same / Opposite Denom.',
    title: 'Like & Opposite Denominators',
    formula: '\\dfrac{A}{C} \\pm \\dfrac{B}{C} = \\dfrac{A \\pm B}{C}, \\quad \\dfrac{B}{b-a} = -\\dfrac{B}{a-b}',
    explanation:
      'With equal denominators, combine numerators directly. If denominators are opposites like $(a-5)$ and $(5-a)$, flip one sign first!',
    example: '\\dfrac{7}{b-8} - \\dfrac{5}{8-b} = \\dfrac{7}{b-8} + \\dfrac{5}{b-8} = \\dfrac{12}{b-8}',
  },
  {
    badge: '§4.1B · Different Denom.',
    title: 'Common Denominator (L.C.M.)',
    formula: '\\dfrac{A}{B} \\pm \\dfrac{C}{D} = \\dfrac{AD \\pm BC}{BD}',
    explanation:
      'Expand each fraction to the **L.C.M.** of the denominators, wrap subtracted numerators in brackets, expand, and leave the denominator factorized.',
    example: '\\dfrac{1}{x+3} + \\dfrac{1}{x-3} = \\dfrac{(x-3) + (x+3)}{(x+3)(x-3)} = \\dfrac{2x}{(x+3)(x-3)}',
  },
];

export const formulaConceptCards: FormulaItem[] = [
  {
    badge: '§4.2 · Formula',
    title: 'What Is a Formula?',
    formula: 'V = Ah, \\quad P = 2a + b, \\quad C = 40n + 100',
    explanation:
      'A **formula** is an equality expressing the exact algebraic relation between two or more variables (often geometry, physics, or pricing models).',
    example: 'V = 160,\\; A = 8 \\implies 160 = 8h \\implies h = 20',
  },
  {
    badge: '§4.2 · Substitution',
    title: 'Direct vs. Embedded Unknowns',
    formula: 'R = \\dfrac{Q + 3}{4} \\xrightarrow{R = 5} 5 = \\dfrac{Q + 3}{4} \\implies Q = 17',
    explanation:
      'Substitute every given value carefully (using brackets for negatives or powers), then evaluate directly or solve the resulting linear equation.',
    example: '\\text{When } A = 7,\\; P = 3(7) + 10 = 31',
  },
  {
    badge: '§4.3 · Subject',
    title: 'Subject of a Formula',
    formula: 'S = \\tfrac{1}{2}at^2 \\; (S), \\quad m\\ell = F \\; (F), \\quad (x+2)y = z \\; (z)',
    explanation:
      'A variable is the **subject** if it stands **alone on one side** (left or right, coefficient $+1$, power $1$) and **never appears on the other side**.',
    example: '\\text{In } (x + 2)y = z,\\; z \\text{ is the subject (even on the RHS!)}',
  },
  {
    badge: '§4.3 · Reciprocal Pattern',
    title: 'Reciprocal Formulae',
    formula: '\\dfrac{1}{p} = \\dfrac{1}{q} - \\dfrac{5}{r} = \\dfrac{r - 5q}{qr} \\implies p = \\dfrac{qr}{r - 5q}',
    explanation:
      'When the target sits in a denominator, isolate its fraction on one side, combine the other side into **one single fraction**, then take reciprocals!',
    example: '\\dfrac{2}{a} + \\dfrac{3}{b} = 7 \\implies \\dfrac{2}{a} = \\dfrac{7b - 3}{b} \\implies a = \\dfrac{2b}{7b - 3}',
  },
];

export const subjectPlaybookSteps = [
  {
    step: 1,
    title: 'Clear Fractions',
    desc: 'Multiply both sides by the denominator(s), or cross-multiply when one fraction equals another.',
  },
  {
    step: 2,
    title: 'Expand Brackets',
    desc: 'Remove parentheses that trap the target variable so every term can move freely.',
  },
  {
    step: 3,
    title: 'Group Target Terms',
    desc: 'Collect every term containing the new subject on one side, and all remaining terms on the other.',
  },
  {
    step: 4,
    title: 'Factor Out Subject',
    desc: 'If the new subject appears twice or more, extract it as a single common factor: $xy - 2x = x(y - 2)$.',
  },
  {
    step: 5,
    title: 'Divide & Verify',
    desc: 'Divide by the multiplying factor and confirm the subject appears once, alone, on one side.',
  },
];

export const ch4WorkedExamples: Omit<WorkedExampleCardProps, 'className'>[] = [
  {
    number: 1,
    title: '§4.1A · Factorize First & Sign-Flip Cancellation',
    problem: 'Simplify $\\dfrac{2x^2 - x}{5y(1 - 2x)}$.',
    steps: [
      {
        label: 'Extract H.C.F. from Numerator',
        math: '\\dfrac{2x^2 - x}{5y(1 - 2x)} = \\dfrac{x(2x - 1)}{5y(1 - 2x)}',
        note: 'Factor out $x$ from both terms in the numerator. Notice $(2x - 1)$ and $(1 - 2x)$ are exact opposites.',
      },
      {
        label: 'Apply the Sign-Flip Trick',
        math: '= \\dfrac{x(2x - 1)}{-5y(2x - 1)}',
        note: 'Rewrite $(1 - 2x)$ as $-(2x - 1)$ so the top and bottom brackets match identically.',
      },
      {
        label: 'Cancel the Common Factor',
        math: '= -\\dfrac{x}{5y}',
        note: 'Cancel the common factor $(2x - 1)$ and place the minus sign cleanly in front of the fraction.',
      },
    ],
    finalAnswer: '-\\dfrac{x}{5y}',
    instantDrill: {
      problem: 'Simplify $\\dfrac{2cd - 6d^2}{(3d - c)c}$. (WS 4A Instant Drill 2a)',
      hint: 'Factor out $2d$ from the numerator, then rewrite $(3d - c)$ as $-(c - 3d)$.',
      steps: [
        '\\dfrac{2cd - 6d^2}{(3d - c)c} = \\dfrac{2d(c - 3d)}{-(c - 3d)c}',
        '\\text{Cancel common factor } (c - 3d):\\quad = -\\dfrac{2d}{c}',
      ],
      answer: '-\\dfrac{2d}{c}',
    },
  },
  {
    number: 2,
    title: '§4.1B I · Multiplication & Division with Opposite Factors',
    problem: 'Simplify $\\dfrac{ap - aq}{pq} \\times \\dfrac{bq}{3(q - p)}$.',
    steps: [
      {
        label: 'Factorize Numerators & Denominators',
        math: '\\dfrac{ap - aq}{pq} \\times \\dfrac{bq}{3(q - p)} = \\dfrac{a(p - q)}{pq} \\times \\dfrac{bq}{3(q - p)}',
        note: 'Extract common factor $a$ from $ap - aq$ so every component is in factored form.',
      },
      {
        label: 'Rewrite Opposite Binomial',
        math: '= \\dfrac{a(p - q)}{pq} \\times \\dfrac{bq}{-3(p - q)}',
        note: 'Use $(q - p) = -(p - q)$ so $(p - q)$ becomes a common factor across the multiplication.',
      },
      {
        label: 'Cancel Shared Factors & Multiply',
        math: '= -\\dfrac{ab}{3p}',
        note: 'Cancel both $(p - q)$ and $q$, leaving $a \\cdot b$ on top and $-3p$ on the bottom.',
      },
    ],
    finalAnswer: '-\\dfrac{ab}{3p}',
    instantDrill: {
      problem: 'Simplify $\\dfrac{12p + 4q}{p - 2} \\div \\dfrac{p(3p + q)}{2 - p}$. (WS 4A Q14a)',
      hint: 'Flip the second fraction first, factor out $4$ from $12p + 4q$, and rewrite $(2 - p) = -(p - 2)$.',
      steps: [
        '\\dfrac{4(3p + q)}{p - 2} \\times \\dfrac{2 - p}{p(3p + q)}',
        '= \\dfrac{4(3p + q)}{p - 2} \\times \\dfrac{-(p - 2)}{p(3p + q)} = -\\dfrac{4}{p}',
      ],
      answer: '-\\dfrac{4}{p}',
    },
  },
  {
    number: 3,
    title: '§4.1B II · Whole Number Minus an Algebraic Fraction',
    problem: 'Simplify $4 - \\dfrac{5 - b}{2b}$.',
    steps: [
      {
        label: 'Express 4 with Denominator 2b',
        math: '4 - \\dfrac{5 - b}{2b} = \\dfrac{8b}{2b} - \\dfrac{5 - b}{2b}',
        note: 'Convert the whole number $4 = \\frac{4 \\times 2b}{2b} = \\frac{8b}{2b}$ so both terms share the same denominator.',
      },
      {
        label: 'Combine with Protective Brackets',
        math: '= \\dfrac{8b - (5 - b)}{2b}',
        note: 'Always wrap $(5 - b)$ in brackets because the minus sign subtracts the **entire** numerator.',
      },
      {
        label: 'Expand & Collect Like Terms',
        math: '= \\dfrac{8b - 5 + b}{2b} = \\dfrac{9b - 5}{2b}',
        note: 'Distribute the minus sign ($-5 + b$) and combine $8b + b = 9b$.',
      },
    ],
    finalAnswer: '\\dfrac{9b - 5}{2b}',
    instantDrill: {
      problem: 'Simplify $\\dfrac{10}{p - 7} - \\dfrac{6}{7 - p}$. (WS 4B Q7a)',
      hint: 'Notice $(7 - p) = -(p - 7)$. Subtracting a negative fraction becomes adding!',
      steps: [
        '\\dfrac{10}{p - 7} - \\dfrac{6}{-(p - 7)} = \\dfrac{10}{p - 7} + \\dfrac{6}{p - 7}',
        '= \\dfrac{10 + 6}{p - 7} = \\dfrac{16}{p - 7}',
      ],
      answer: '\\dfrac{16}{p - 7}',
    },
  },
  {
    number: 4,
    title: '§4.1B II · Subtracting Fractions with Binomial Denominators',
    problem: 'Simplify $\\dfrac{1}{3x + 1} - \\dfrac{1}{3x - 1}$.',
    steps: [
      {
        label: 'Build the L.C.M. Denominator',
        math: '\\dfrac{1}{3x + 1} - \\dfrac{1}{3x - 1} = \\dfrac{3x - 1}{(3x + 1)(3x - 1)} - \\dfrac{3x + 1}{(3x + 1)(3x - 1)}',
        note: 'Since $(3x + 1)$ and $(3x - 1)$ share no common factor, their L.C.M. is $(3x + 1)(3x - 1)$.',
      },
      {
        label: 'Combine Numerators with Brackets',
        math: '= \\dfrac{(3x - 1) - (3x + 1)}{(3x + 1)(3x - 1)}',
        note: 'Place brackets around $(3x + 1)$ before subtracting to avoid sign errors.',
      },
      {
        label: 'Simplify Numerator (Keep Denom. Factored)',
        math: '= \\dfrac{3x - 1 - 3x - 1}{(3x + 1)(3x - 1)} = -\\dfrac{2}{(3x + 1)(3x - 1)}',
        note: 'The $3x$ terms cancel ($3x - 3x = 0$), leaving $-2$ in the numerator.',
      },
    ],
    finalAnswer: '-\\dfrac{2}{(3x + 1)(3x - 1)}',
    instantDrill: {
      problem: 'Simplify $\\dfrac{1}{x + 3} + \\dfrac{1}{x - 3}$. (WS 4B Instant Drill 6)',
      hint: 'The L.C.M. is $(x + 3)(x - 3)$. Watch $-3$ and $+3$ cancel in the numerator!',
      steps: [
        '\\dfrac{x - 3}{(x + 3)(x - 3)} + \\dfrac{x + 3}{(x + 3)(x - 3)}',
        '= \\dfrac{x - 3 + x + 3}{(x + 3)(x - 3)} = \\dfrac{2x}{(x + 3)(x - 3)}',
      ],
      answer: '\\dfrac{2x}{(x + 3)(x - 3)}',
    },
  },
  {
    number: 5,
    title: '§4.2 · Formula Substitution & Solving Embedded Unknowns',
    problem:
      'The price \\$$P$ of a 5-day travel package is given by $P = 4H + F$, where \\$$H$ is the hotel room rent per night and \\$$F$ is the flight fee. If $P = 3200$ and $F = 1200$, find the hotel rent per night.',
    steps: [
      {
        label: 'Substitute Known Values',
        math: '3200 = 4H + 1200',
        note: 'Replace $P$ with $3200$ and $F$ with $1200$ directly into the formula.',
      },
      {
        label: 'Isolate the Term with H',
        math: '3200 - 1200 = 4H \\implies 2000 = 4H',
        note: 'Subtract $1200$ from both sides to isolate $4H$.',
      },
      {
        label: 'Solve for H & State Units',
        math: 'H = \\dfrac{2000}{4} = 500',
        note: 'Divide both sides by $4$. Therefore, the hotel room rent is \\$500 per night.',
      },
    ],
    finalAnswer: '\\$500',
    instantDrill: {
      problem: 'Consider $\\dfrac{1}{P} = \\dfrac{C}{A^2 + B}$. If $P = 7$, $A = 6$, and $C = 8$, find $B$. (WS 4C Q6)',
      hint: 'Substitute $P = 7$, $A = 6$, $C = 8$, then cross-multiply to eliminate the fractions.',
      steps: [
        '\\dfrac{1}{7} = \\dfrac{8}{6^2 + B}',
        '6^2 + B = 8 \\times 7 \\implies 36 + B = 56',
        'B = 56 - 36 = 20',
      ],
      answer: 'B = 20',
    },
  },
  {
    number: 6,
    title: '§4.3 · Change of Subject When the Target Appears Twice',
    problem: 'Make $h$ the subject of the formula $\\dfrac{hk - 8}{h + k} = 4$.',
    steps: [
      {
        label: 'Clear the Fraction',
        math: 'hk - 8 = 4(h + k)',
        note: 'Multiply both sides by the denominator $(h + k)$.',
      },
      {
        label: 'Expand Brackets',
        math: 'hk - 8 = 4h + 4k',
        note: 'Distribute $4$ across $(h + k)$ so $h$ is freed from the bracket.',
      },
      {
        label: 'Group All h-Terms on One Side',
        math: 'hk - 4h = 4k + 8',
        note: 'Move $4h$ to the LHS and $-8$ to the RHS so every $h$ term stands together.',
      },
      {
        label: 'Factor Out h & Divide',
        math: 'h(k - 4) = 4k + 8 \\implies h = \\dfrac{4k + 8}{k - 4}',
        note: 'Extract $h$ as a common factor, then divide both sides by $(k - 4)$. Now $h$ appears only once!',
      },
    ],
    finalAnswer: 'h = \\dfrac{4k + 8}{k - 4}',
    instantDrill: {
      problem: 'Make $a$ the subject of $\\dfrac{2}{a} + \\dfrac{3}{b} = 7$. (WS 4D Instant Drill 4)',
      hint: 'Isolate $\\frac{2}{a}$, combine the RHS into one fraction over $b$, then take the reciprocal of both sides!',
      steps: [
        '\\dfrac{2}{a} = 7 - \\dfrac{3}{b} = \\dfrac{7b - 3}{b}',
        '\\dfrac{a}{2} = \\dfrac{b}{7b - 3} \\implies a = \\dfrac{2b}{7b - 3}',
      ],
      answer: 'a = \\dfrac{2b}{7b - 3}',
    },
  },
];

export const ch4CommonTraps: Omit<CommonTrapCardProps, 'className'>[] = [
  {
    title: 'Cancelling Terms Instead of Factors',
    wrongLatex: '\\dfrac{x + 2}{2} = x + 1',
    wrongNote: 'Slashing the $2$ inside an addition breaks the value of the fraction.',
    rightLatex: '\\dfrac{2x + 2}{2} = \\dfrac{2(x + 1)}{2} = x + 1',
    rightNote: 'Only factorized multiples of the entire numerator can cancel; $\\frac{x+2}{2}$ is already simplest.',
    why: 'Test with $x = 4$: $\\frac{4 + 2}{2} = 3$, NOT $4 + 1 = 5$. Always **factorize first**, then cancel common factors!',
  },
  {
    title: 'Dropping Brackets After a Minus Sign',
    wrongLatex: '3 - \\dfrac{1 - y}{6y} = \\dfrac{18y - 1 - y}{6y} = \\dfrac{17y - 1}{6y}',
    wrongNote: 'Only the first term ($1$) got negated, leaving $-y$ untouched.',
    rightLatex: '3 - \\dfrac{1 - y}{6y} = \\dfrac{18y - (1 - y)}{6y} = \\dfrac{19y - 1}{6y}',
    rightNote: 'Wrap the whole numerator $(1 - y)$ in brackets before subtracting so $-(-y) = +y$.',
    why: 'A fraction bar acts as an invisible grouping bracket around its entire numerator. Never skip brackets after a minus sign!',
  },
  {
    title: 'Missing the Negative Sign on Opposite Factors',
    wrongLatex: '\\dfrac{a - b}{b - a} = 1',
    wrongNote: 'Treating $(a - b)$ and $(b - a)$ as identical loses the negative sign.',
    rightLatex: '\\dfrac{a - b}{b - a} = \\dfrac{a - b}{-(a - b)} = -1',
    rightNote: 'Pull out $-1$ to reverse the subtraction order before cancelling.',
    why: 'While addition commutes ($a + b = b + a$), subtraction flips sign ($b - a = -(a - b)$). Try $a = 5, b = 2$: $\\frac{3}{-3} = -1$.',
  },
  {
    title: 'Leaving the New Subject on Both Sides',
    wrongLatex: 'x = \\dfrac{y + 2}{5 - y} \\implies y = 5x - xy - 2',
    wrongNote: 'Incomplete rearrangement: the target $y$ still hides inside $-xy$ on the RHS!',
    rightLatex: '5x - 2 = y + xy \\implies 5x - 2 = y(1 + x) \\implies y = \\dfrac{5x - 2}{1 + x}',
    rightNote: 'Group all $y$-terms on one side, factor out $y$, and divide by $(1 + x)$.',
    why: 'A valid subject must stand completely alone on one side and appear **nowhere** on the other side.',
  },
];

export const ch4QuizQuestions: QuizQuestion[] = [
  {
    id: 'ch4-q1',
    prompt: 'Which of the following expressions is **NOT** an algebraic fraction?',
    options: [
      '$\\dfrac{1}{x}$',
      '$\\dfrac{3y}{y + 1}$',
      '$\\dfrac{m - n}{5}$',
      '$\\dfrac{n - 1}{mn^2}$',
    ],
    correctIndex: 2,
    hint: 'Check each denominator carefully — an algebraic fraction requires at least one variable in its denominator.',
    explanation:
      'In $\\dfrac{m - n}{5}$, the denominator is the constant $5$ with no variable, so it is a polynomial rather than an algebraic fraction. All three other choices have variable(s) in their denominators.',
  },
  {
    id: 'ch4-q2',
    prompt: 'Simplify $\\dfrac{xy + 4y - 5x - 20}{x(y - 5)}$.',
    options: [
      '$\\dfrac{x + 4}{x}$',
      '$\\dfrac{x - 4}{x}$',
      '$\\dfrac{y + 4}{x}$',
      '$4$',
    ],
    correctIndex: 0,
    hint: 'Factorize the 4-term numerator by grouping pairs: $(xy + 4y) - (5x + 20)$.',
    explanation:
      'Group terms in pairs: $xy + 4y - 5x - 20 = y(x + 4) - 5(x + 4) = (x + 4)(y - 5)$. Cancelling the common factor $(y - 5)$ gives $\\dfrac{x + 4}{x}$.',
  },
  {
    id: 'ch4-q3',
    prompt: 'Simplify $\\dfrac{4b - 10a}{c^2} \\div \\dfrac{5a - 2b}{c^3}$.',
    options: [
      '$2c$',
      '$-2c$',
      '$-\\dfrac{2}{c}$',
      '$\\dfrac{2}{c}$',
    ],
    correctIndex: 1,
    hint: 'Flip the divisor to multiply, then factor $-2$ out of $4b - 10a$ so it matches $(5a - 2b)$.',
    explanation:
      'Rewrite $\\dfrac{4b - 10a}{c^2} \\times \\dfrac{c^3}{5a - 2b} = \\dfrac{-2(5a - 2b)}{c^2} \\times \\dfrac{c^3}{5a - 2b}$. Cancelling $(5a - 2b)$ and $c^2$ leaves $-2c$.',
  },
  {
    id: 'ch4-q4',
    prompt: 'Simplify $\\dfrac{9}{3m - n} + \\dfrac{4}{n - 3m}$.',
    options: [
      '$\\dfrac{13}{3m - n}$',
      '$\\dfrac{5}{n - 3m}$',
      '$\\dfrac{5}{3m - n}$',
      '$-\\dfrac{13}{3m - n}$',
    ],
    correctIndex: 2,
    hint: 'Notice that $(n - 3m) = -(3m - n)$, so adding the second fraction becomes subtracting!',
    explanation:
      'Since $n - 3m = -(3m - n)$, we get $\\dfrac{9}{3m - n} - \\dfrac{4}{3m - n} = \\dfrac{9 - 4}{3m - n} = \\dfrac{5}{3m - n}$.',
  },
  {
    id: 'ch4-q5',
    prompt: 'Simplify $\\dfrac{1}{2k + 1} - \\dfrac{3}{3k - 2}$.',
    options: [
      '$\\dfrac{-3k + 1}{(2k + 1)(3k - 2)}$',
      '$\\dfrac{-3k - 5}{(2k + 1)(3k - 2)}$',
      '$\\dfrac{9k + 1}{(2k + 1)(3k - 2)}$',
      '$\\dfrac{-2}{(2k + 1)(3k - 2)}$',
    ],
    correctIndex: 1,
    hint: 'Use L.C.M. $(2k + 1)(3k - 2)$ and wrap $3(2k + 1)$ in brackets after the minus sign.',
    explanation:
      'Expanding to the L.C.M. gives $\\dfrac{(3k - 2) - 3(2k + 1)}{(2k + 1)(3k - 2)} = \\dfrac{3k - 2 - 6k - 3}{(2k + 1)(3k - 2)} = \\dfrac{-3k - 5}{(2k + 1)(3k - 2)}$.',
  },
  {
    id: 'ch4-q6',
    prompt:
      'Consider the formula $A = \\dfrac{1}{2}bh - a^2$. If $A = 26$, $a = 3$, and $b = 7$, find the value of $h$.',
    options: ['$5$', '$8$', '$10$', '$12$'],
    correctIndex: 2,
    hint: 'Substitute $A = 26$, $a = 3$, $b = 7$, add $3^2 = 9$ to both sides, then solve for $h$.',
    explanation:
      'Substituting gives $26 = \\frac{1}{2}(7)h - 3^2 \\implies 26 + 9 = \\frac{7}{2}h \\implies 35 = \\frac{7}{2}h \\implies 70 = 7h \\implies h = 10$.',
  },
  {
    id: 'ch4-q7',
    prompt: 'Make $x$ the subject of the formula $\\dfrac{x + 3}{x} = \\dfrac{2y - 4}{y}$.',
    options: [
      '$x = \\dfrac{3y}{y + 4}$',
      '$x = \\dfrac{3y}{y - 4}$',
      '$x = \\dfrac{y - 4}{3y}$',
      '$x = \\dfrac{3y}{4 - y}$',
    ],
    correctIndex: 1,
    hint: 'Cross-multiply first, expand both sides, collect all $x$-terms on one side, and factor out $x$.',
    explanation:
      'Cross-multiplying gives $y(x + 3) = x(2y - 4) \\implies xy + 3y = 2xy - 4x \\implies 3y = xy - 4x = x(y - 4) \\implies x = \\dfrac{3y}{y - 4}$.',
  },
];
