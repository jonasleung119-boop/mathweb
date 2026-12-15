import type {
  CommonTrapCardProps,
  QuizQuestion,
  WorkedExampleCardProps,
} from '../../components';

export type IdentityFormulaItem = {
  id: string;
  badge: string;
  title: string;
  formula: string;
  explanation: string;
  example: string;
};

export const CORE_IDENTITIES: IdentityFormulaItem[] = [
  {
    id: 'dos',
    badge: '§3.2 · Identity 1',
    title: 'Difference of Two Squares',
    formula: '(a + b)(a - b) \\equiv a^2 - b^2',
    explanation:
      'Multiplying the **sum** and the **difference** of the same two terms cancels the middle $ab$ terms completely ($+ab - ab = 0$). Works in both directions for fast expansion and mental arithmetic.',
    example: '(3y + 5)(3y - 5) = (3y)^2 - 5^2 = 9y^2 - 25',
  },
  {
    id: 'square-sum',
    badge: '§3.3A · Identity 2',
    title: 'Square of the Sum',
    formula: '(a + b)^2 \\equiv a^2 + 2ab + b^2',
    explanation:
      'Squaring a sum produces **three terms**: the square of the first term, **twice the product** of both terms ($+2ab$), and the square of the second term.',
    example: '(2 + 5y)^2 = 2^2 + 2(2)(5y) + (5y)^2 = 4 + 20y + 25y^2',
  },
  {
    id: 'square-diff',
    badge: '§3.3B · Identity 3',
    title: 'Square of the Difference',
    formula: '(a - b)^2 \\equiv a^2 - 2ab + b^2',
    explanation:
      'Only the middle term is negative ($-2ab$). The final term $+b^2$ is **always positive** because $(-b)^2 = +b^2$.',
    example: '(3y - 5)^2 = (3y)^2 - 2(3y)(5) + 5^2 = 9y^2 - 30y + 25',
  },
];

export const WORKED_EXAMPLES: WorkedExampleCardProps[] = [
  {
    number: 1,
    title: 'Proving an Equation is an Identity (§3.1A)',
    problem: 'Prove that the equation $3(6x - 4) = 2(9x - 6)$ is an identity.',
    steps: [
      {
        label: 'Simplify L.H.S. independently',
        math: '\\text{L.H.S.} = 3(6x - 4) = 18x - 12',
        note: 'Always simplify the left-hand side on its own — never move terms across the $=$ sign when proving an identity.',
      },
      {
        label: 'Simplify R.H.S. independently',
        math: '\\text{R.H.S.} = 2(9x - 6) = 18x - 12',
        note: 'Expand the right-hand side separately and collect any like terms.',
      },
      {
        label: 'Compare & Conclude with ≡',
        math: '\\because \\text{L.H.S.} = \\text{R.H.S.} \\qquad \\therefore 3(6x - 4) \\equiv 2(9x - 6)',
        note: 'Because both sides simplify to the exact same expression for all values of $x$, replace $=$ with the identity symbol $\\equiv$.',
      },
    ],
    finalAnswer: '$3(6x - 4) \\equiv 2(9x - 6)$ (Identity proved)',
    instantDrill: {
      problem: 'Prove that the equation $4(5x - 7) = 2(-14 + 10x)$ is an identity.',
      hint: 'Expand L.H.S. and R.H.S. separately, then rearrange the R.H.S. terms in the same order to compare.',
      steps: [
        '$\\text{L.H.S.} = 4(5x - 7) = 20x - 28$',
        '$\\text{R.H.S.} = 2(-14 + 10x) = -28 + 20x = 20x - 28$',
        '$\\because \\text{L.H.S.} = \\text{R.H.S.}, \\quad \\therefore 4(5x - 7) \\equiv 2(-14 + 10x)$',
      ],
      answer: '$4(5x - 7) \\equiv 2(-14 + 10x)$ (Identity proved)',
    },
  },
  {
    number: 2,
    title: 'Disproving an Identity — Two Methods (§3.1A)',
    problem: 'Prove that the equation $2(3 - 5x) + 6 = 12 - 5x$ is **not** an identity.',
    steps: [
      {
        label: 'Method 1: Simplify L.H.S. & R.H.S.',
        math: '\\text{L.H.S.} = 2(3 - 5x) + 6 = 6 - 10x + 6 = 12 - 10x',
        note: 'Compare with $\\text{R.H.S.} = 12 - 5x$. Since the $x$-coefficients differ ($-10 \\neq -5$), $\\text{L.H.S.} \\neq \\text{R.H.S.}$',
      },
      {
        label: 'Method 2: Pick a Single Counterexample',
        math: '\\text{When } x = 1: \\quad \\text{L.H.S.} = 2(3 - 5) + 6 = 2, \\quad \\text{R.H.S.} = 12 - 5 = 7',
        note: 'One value where $\\text{L.H.S.} \\neq \\text{R.H.S.}$ instantly disproves an identity. (Note: $x = 0$ happens to give $12 = 12$, so if your first test matches, test another value like $x = 1$!)',
      },
      {
        label: 'State Conclusion Clearly',
        math: '\\because \\text{L.H.S.} \\neq \\text{R.H.S.}',
        note: 'Therefore $2(3 - 5x) + 6 = 12 - 5x$ is **not** an identity.',
      },
    ],
    finalAnswer: '$2(3 - 5x) + 6 = 12 - 5x$ is **not** an identity.',
    instantDrill: {
      problem: 'Prove that the equation $n^2 + 4(n - 1) = n^2 + 4n + 4$ is **not** an identity.',
      hint: 'Either expand the L.H.S. to compare constant terms, or substitute a quick value like $n = 0$.',
      steps: [
        '**Method 1 (Algebraic):** $\\text{L.H.S.} = n^2 + 4n - 4$, while $\\text{R.H.S.} = n^2 + 4n + 4$.',
        '**Method 2 (Counterexample):** When $n = 0$, $\\text{L.H.S.} = 0^2 + 4(0 - 1) = -4 \\neq 4 = \\text{R.H.S.}$',
        '$\\because \\text{L.H.S.} \\neq \\text{R.H.S.}$, the equation is not an identity.',
      ],
      answer: '$n^2 + 4(n - 1) = n^2 + 4n + 4$ is **not** an identity.',
    },
  },
  {
    number: 3,
    title: 'Finding Unknown Constants in an Identity (§3.1B)',
    problem:
      'If $(x - 5)(x + A) + 8 \\equiv x(x + 9) + B$, where $A$ and $B$ are constants, find the values of $A$ and $B$.',
    steps: [
      {
        label: 'Expand & Group L.H.S.',
        math: '\\text{L.H.S.} = x^2 + Ax - 5x - 5A + 8 = x^2 + (A - 5)x + (8 - 5A)',
        note: 'Expand the binomial product and collect the $x^2$, $x$, and constant terms cleanly.',
      },
      {
        label: 'Expand R.H.S.',
        math: '\\text{R.H.S.} = x(x + 9) + B = x^2 + 9x + B',
        note: 'Write the right-hand side in matching descending powers of $x$.',
      },
      {
        label: 'Compare Coefficients of x',
        math: 'A - 5 = 9 \\implies A = 14',
        note: 'In an identity, the coefficients of like terms on both sides must be identical.',
      },
      {
        label: 'Compare Constant Terms (or Substitute x = 5)',
        math: 'B = 8 - 5A = 8 - 5(14) = 8 - 70 = -62',
        note: 'Quick substitution check: setting $x = 5$ in the original identity zeros out $(x - 5)(x + A)$, giving $8 = 5(14) + B \\implies B = -62$!',
      },
    ],
    finalAnswer: 'A = 14, \\quad B = -62',
    instantDrill: {
      problem:
        'If $(2x + 7)(x + P) - 5 \\equiv x(2x + 1) + Q$, where $P$ and $Q$ are constants, find $P$ and $Q$.',
      hint: 'Expand both sides completely, group the $x$-terms on the L.H.S. as $(7 + 2P)x$, then compare like terms.',
      steps: [
        '$\\text{L.H.S.} = 2x^2 + 2Px + 7x + 7P - 5 = 2x^2 + (7 + 2P)x + (7P - 5)$',
        '$\\text{R.H.S.} = 2x^2 + x + Q$',
        'Comparing $x$-terms: $7 + 2P = 1 \\implies 2P = -6 \\implies P = -3$',
        'Comparing constants: $Q = 7P - 5 = 7(-3) - 5 = -26$',
      ],
      answer: 'P = -3, \\quad Q = -26',
    },
  },
  {
    number: 4,
    title: 'Difference of Two Squares: Hidden Signs & Powers (§3.2)',
    problem:
      'Expand the following expressions: (a) $(-a - 2b)(a - 2b)$ and (b) $(-4 + x^2)(-4 - x^2)$.',
    steps: [
      {
        label: 'Part (a) — Identify Same vs. Opposite Terms',
        math: '(-a - 2b)(a - 2b) = (-2b - a)(-2b + a)',
        note: 'Notice $-2b$ keeps the **same sign** in both brackets, while $a$ flips sign ($-a$ vs. $+a$). Put the identical term first!',
      },
      {
        label: 'Part (a) — Apply (u − v)(u + v) ≡ u² − v²',
        math: '= (-2b)^2 - a^2 = 4b^2 - a^2',
        note: 'Here $u = -2b$ and $v = a$. Remember $(-2b)^2 = +4b^2$. Alternative: factor out $-1$ first: $-(a + 2b)(a - 2b) = -(a^2 - 4b^2) = 4b^2 - a^2$.',
      },
      {
        label: 'Part (b) — Match u = −4 and v = x²',
        math: '(-4 + x^2)(-4 - x^2) = (-4)^2 - (x^2)^2',
        note: 'Both brackets begin with $-4$, followed by $+x^2$ and $-x^2$.',
      },
      {
        label: 'Part (b) — Simplify Powers',
        math: '= 16 - x^4',
        note: 'By the power-of-a-power law, $(x^2)^2 = x^{2 \\times 2} = x^4$ and $(-4)^2 = +16$.',
      },
    ],
    finalAnswer: '\\text{(a) } 4b^2 - a^2 \\qquad \\text{(b) } 16 - x^4',
    instantDrill: {
      problem: 'Expand: (a) $(-c - 3d)(c - 3d)$ and (b) $(-x^2 + 8)(-x^2 - 8)$.',
      hint: 'Spot the term that keeps the exact same sign in both brackets — square that term first, then subtract the square of the sign-flipping term.',
      steps: [
        '(a) $(-c - 3d)(c - 3d) = (-3d - c)(-3d + c) = (-3d)^2 - c^2 = 9d^2 - c^2$',
        '(b) $(-x^2 + 8)(-x^2 - 8) = (-x^2)^2 - 8^2 = x^4 - 64$',
      ],
      answer: '\\text{(a) } 9d^2 - c^2 \\qquad \\text{(b) } x^4 - 64',
    },
  },
  {
    number: 5,
    title: 'Perfect Squares, Outside Factors & Grouping (§3.3)',
    problem:
      'Expand: (a) $2(7x - 2y)^2$, and (b) $(z + 3y - x)(z - 3y + x)$ by using $(3y - x)^2$.',
    steps: [
      {
        label: 'Part (a) — Expand the Square BEFORE Multiplying by 2',
        math: '2(7x - 2y)^2 = 2\\bigl[(7x)^2 - 2(7x)(2y) + (2y)^2\\bigr]',
        note: 'Crucial order-of-operations rule: never push the outside $2$ into the bracket before squaring — $2(7x - 2y)^2 \\neq (14x - 4y)^2$!',
      },
      {
        label: 'Part (a) — Simplify Inside, Then Distribute 2',
        math: '= 2(49x^2 - 28xy + 4y^2) = 98x^2 - 56xy + 8y^2',
        note: 'Multiply every term inside the parentheses by $2$.',
      },
      {
        label: 'Part (b) — Group Matching & Opposite Terms',
        math: '(z + 3y - x)(z - 3y + x) = \\bigl[z + (3y - x)\\bigr]\\bigl[z - (3y - x)\\bigr]',
        note: 'Factor $-1$ from $-3y + x = -(3y - x)$ to reveal a Difference of Two Squares structure!',
      },
      {
        label: 'Part (b) — Combine Both Identities Safely',
        math: '= z^2 - (3y - x)^2 = z^2 - (9y^2 - 6xy + x^2) = z^2 - 9y^2 + 6xy - x^2',
        note: 'Keep parentheses around $(9y^2 - 6xy + x^2)$ so the leading minus sign flips every term inside.',
      },
    ],
    finalAnswer: '\\text{(a) } 98x^2 - 56xy + 8y^2 \\qquad \\text{(b) } z^2 - 9y^2 + 6xy - x^2',
    instantDrill: {
      problem: 'Expand: (a) $3(5r + 8s)^2$, and (b) $(c + a + b)(c - a - b)$.',
      hint: 'In (a), expand $(5r + 8s)^2$ inside brackets first. In (b), group as $[c + (a + b)][c - (a + b)]$.',
      steps: [
        '(a) $3(5r + 8s)^2 = 3(25r^2 + 80rs + 64s^2) = 75r^2 + 240rs + 192s^2$',
        '(b) $(c + a + b)(c - a - b) = [c + (a + b)][c - (a + b)] = c^2 - (a + b)^2$',
        '$= c^2 - (a^2 + 2ab + b^2) = c^2 - a^2 - 2ab - b^2$',
      ],
      answer: '\\text{(a) } 75r^2 + 240rs + 192s^2 \\qquad \\text{(b) } c^2 - a^2 - 2ab - b^2',
    },
  },
  {
    number: 6,
    title: 'Fast Mental Arithmetic Without a Calculator (§3.2 & §3.3)',
    problem:
      'Without using a calculator, find the exact values of: (a) $52^2 - 48^2$, (b) $102 \\times 98$, and (c) $98^2$.',
    steps: [
      {
        label: 'Part (a) — Reverse Difference of Two Squares',
        math: '52^2 - 48^2 = (52 + 48)(52 - 48) = 100 \\times 4 = 400',
        note: 'Since $52 + 48 = 100$, factoring $a^2 - b^2 \\equiv (a+b)(a-b)$ avoids messy squaring entirely.',
      },
      {
        label: 'Part (b) — Center Symmetric Numbers on 100',
        math: '102 \\times 98 = (100 + 2)(100 - 2) = 100^2 - 2^2 = 10\\,000 - 4 = 9\\,996',
        note: 'Both $102$ and $98$ are distance $2$ from the round midpoint $100$.',
      },
      {
        label: 'Part (c) — Square of a Difference Around 100',
        math: '98^2 = (100 - 2)^2 = 100^2 - 2(100)(2) + 2^2 = 10\\,000 - 400 + 4 = 9\\,604',
        note: 'Rewrite $98$ as $100 - 2$ and apply $(a - b)^2 \\equiv a^2 - 2ab + b^2$.',
      },
    ],
    finalAnswer: '\\text{(a) } 400 \\qquad \\text{(b) } 9\\,996 \\qquad \\text{(c) } 9\\,604',
    instantDrill: {
      problem:
        'Without using a calculator, evaluate: (a) $61^2 - 39^2$, (b) $203 \\times 197$, and (c) $59^2$.',
      hint: 'Spot clean round bases: $61 + 39 = 100$, $203$ and $197$ sit around $200$, and $59 = 60 - 1$.',
      steps: [
        '(a) $61^2 - 39^2 = (61 + 39)(61 - 39) = 100 \\times 22 = 2\\,200$',
        '(b) $203 \\times 197 = (200 + 3)(200 - 3) = 200^2 - 3^2 = 40\\,000 - 9 = 39\\,991$',
        '(c) $59^2 = (60 - 1)^2 = 60^2 - 2(60)(1) + 1^2 = 3\\,600 - 120 + 1 = 3\\,481$',
      ],
      answer: '\\text{(a) } 2\\,200 \\qquad \\text{(b) } 39\\,991 \\qquad \\text{(c) } 3\\,481',
    },
  },
];

export const COMMON_TRAPS: CommonTrapCardProps[] = [
  {
    title: 'Dropping the Middle Term 2ab in (a + b)²',
    wrongLatex: '(x + 3)^2 = x^2 + 9',
    wrongNote: 'Distributing the power across addition completely erases the two rectangular $ab$ strips.',
    rightLatex: '(x + 3)^2 \\equiv x^2 + 2(x)(3) + 3^2 = x^2 + 6x + 9',
    rightNote: 'Squaring a sum ALWAYS produces three terms: $a^2$, $+2ab$, and $+b^2$.',
    why: 'Test $x = 2$: $(2 + 3)^2 = 25$, whereas $2^2 + 9 = 13$ — you lost $2(2)(3) = 12$!',
  },
  {
    title: 'Confusing (a − b)² with a² − b²',
    wrongLatex: '(3y - 5)^2 = 9y^2 - 25',
    wrongNote: 'Writing $-25$ and omitting $-30y$ mixes up Square of a Difference with Difference of Two Squares.',
    rightLatex: '(3y - 5)^2 \\equiv (3y)^2 - 2(3y)(5) + 5^2 = 9y^2 - 30y + 25',
    rightNote: 'The last term $+b^2$ is ALWAYS positive, and the middle term is $-2ab$.',
    why: 'Only $(a + b)(a - b)$ collapses to $a^2 - b^2$. When both brackets are $(a - b)(a - b)$, the middle terms add up to $-2ab$ instead of cancelling.',
  },
  {
    title: 'Proving an Identity by Checking Only 1 or 2 Numbers',
    wrongLatex: 'x = 1 \\implies 2(1)+1 = 1+2 \\;\\therefore\\; 2x+1 \\equiv x+2',
    wrongNote: 'Matching at $x = 1$ (or even at two numbers) NEVER proves an equation holds for all real values.',
    rightLatex: 'x = 0 \\implies \\text{L.H.S.} = 1 \\neq 2 = \\text{R.H.S.} \\;\\therefore\\; \\text{Not an identity}',
    rightNote: 'Use **algebraic simplification** to prove an identity. Use **substitution** only to disprove one!',
    why: 'One matching number proves nothing about the infinitely many other values of $x$, whereas one single mismatch instantly breaks the identity.',
  },
  {
    title: 'Sign & Outside-Factor Errors: −(x − 3)² and 2(7x − 2y)²',
    wrongLatex: '-(x - 3)^2 = -x^2 - 6x + 9 \\quad \\text{or} \\quad 2(7x - 2y)^2 = (14x - 4y)^2',
    wrongNote: 'Pushing a minus sign or coefficient inside BEFORE squaring (or dropping brackets) flips signs and multiplies by $4$ instead of $2$.',
    rightLatex: '-(x - 3)^2 = -(x^2 - 6x + 9) = -x^2 + 6x - 9',
    rightNote: 'Expand the perfect square inside brackets FIRST, then distribute the outside $-1$ or $2$ to every term.',
    why: 'Exponents come before multiplication: $2(7x - 2y)^2 = 2(49x^2 - 28xy + 4y^2) = 98x^2 - 56xy + 8y^2$, NOT $(14x - 4y)^2 = 196x^2 - 112xy + 16y^2$.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'ch3-q1',
    prompt: 'Which of the following equations is an **identity**?',
    options: [
      '$(y - 2)(y + 7) = y(y + 5) + 14$',
      '$(2y + 3)(y - 4) = 2(y^2 - 6) - 5y$',
      '$3(2 - x) = 2(-x + 3)$',
      '$k^2 - 5k - 3 = k(k - 5) + 3$',
    ],
    correctIndex: 1,
    hint: 'Expand L.H.S. and R.H.S. separately (or test $y = 0$, $x = 1$, $k = 0$ to eliminate non-identities quickly).',
    explanation:
      'For $(2y + 3)(y - 4) = 2(y^2 - 6) - 5y$: $\\text{L.H.S.} = 2y^2 - 8y + 3y - 12 = 2y^2 - 5y - 12$, and $\\text{R.H.S.} = 2y^2 - 12 - 5y = 2y^2 - 5y - 12$. Since $\\text{L.H.S.} = \\text{R.H.S.}$, it is an identity!',
  },
  {
    id: 'ch3-q2',
    prompt:
      'For the equation $2(3 - 5x) + 6 = 12 - 5x$, substituting $x = 0$ gives $\\text{L.H.S.} = 12$ and $\\text{R.H.S.} = 12$. What can we correctly conclude?',
    options: [
      'It is definitely an identity because both sides equal $12$.',
      'Testing one more value like $x = 2$ would be enough to prove it is an identity.',
      '$x = 0$ is a solution, but we must check further — at $x = 1$, $\\text{L.H.S.} = 2 \\neq 7 = \\text{R.H.S.}$, so it is **not** an identity.',
      'It is not an identity because $x = 0$ is not allowed in substitution.',
    ],
    correctIndex: 2,
    hint: 'Remember: substitution can disprove an identity with a single mismatch, but can never prove one with a finite number of matches.',
    explanation:
      'Matching at $x = 0$ only shows $x = 0$ is one solution. Algebraically, $\\text{L.H.S.} = 12 - 10x \\neq 12 - 5x$, and at $x = 1$, $\\text{L.H.S.} = 2 \\neq 7 = \\text{R.H.S.}$, proving it is **not** an identity.',
  },
  {
    id: 'ch3-q3',
    prompt:
      'If $3x^2 + A(5x - 6) - 8 \\equiv (Bx - 4)(x + 8)$, where $A$ and $B$ are constants, find $A$ and $B$.',
    options: [
      '$A = 4,\\; B = 3$',
      '$A = -4,\\; B = 3$',
      '$A = 3,\\; B = 4$',
      '$A = 4,\\; B = -3$',
    ],
    correctIndex: 0,
    hint: 'Expand both sides. Compare the $x^2$ terms first to find $B$, then compare the $x$ terms (or constants) to find $A$.',
    explanation:
      '$\\text{L.H.S.} = 3x^2 + 5Ax - 6A - 8$ and $\\text{R.H.S.} = Bx^2 + (8B - 4)x - 32$. Comparing $x^2$-terms gives $B = 3$. Comparing $x$-terms gives $5A = 8(3) - 4 = 20 \\implies A = 4$. (Check constant: $-6(4) - 8 = -32$, exact match!)',
  },
  {
    id: 'ch3-q4',
    prompt: 'Expand $(3x - 7y)(-7y - 3x)$.',
    options: [
      '$9x^2 - 49y^2$',
      '$49y^2 - 9x^2$',
      '$-9x^2 - 49y^2$',
      '$49y^2 - 42xy + 9x^2$',
    ],
    correctIndex: 1,
    hint: 'Rewrite the first bracket as $(-7y + 3x)$ so the identical term $-7y$ comes first in both brackets.',
    explanation:
      '$(3x - 7y)(-7y - 3x) = (-7y + 3x)(-7y - 3x) = (-7y)^2 - (3x)^2 = 49y^2 - 9x^2$. Notice $-7y$ stays the same in both brackets while $3x$ changes sign.',
  },
  {
    id: 'ch3-q5',
    prompt:
      'Without using a calculator, which identity calculation gives the exact value of $14.5^2 - 5.5^2$?',
    options: [
      '$(14.5 - 5.5)^2 = 9^2 = 81$',
      '$(14.5 + 5.5)(14.5 - 5.5) = 20 \\times 9 = 180$',
      '$14.5^2 - 2(14.5)(5.5) + 5.5^2 = 81$',
      '$(14.5 + 5.5)^2 = 20^2 = 400$',
    ],
    correctIndex: 1,
    hint: 'Apply the Difference of Two Squares identity $a^2 - b^2 \\equiv (a + b)(a - b)$ with $a = 14.5$ and $b = 5.5$.',
    explanation:
      'Using $a^2 - b^2 \\equiv (a + b)(a - b)$: $14.5^2 - 5.5^2 = (14.5 + 5.5)(14.5 - 5.5) = 20 \\times 9 = 180$.',
  },
  {
    id: 'ch3-q6',
    prompt: 'Expand $(-4h - 9k)^2$.',
    options: [
      '$16h^2 - 72hk + 81k^2$',
      '$-16h^2 - 72hk - 81k^2$',
      '$16h^2 + 81k^2$',
      '$16h^2 + 72hk + 81k^2$',
    ],
    correctIndex: 3,
    hint: 'Factor out $-1$ inside the square: $(-4h - 9k)^2 = [-(4h + 9k)]^2 = (4h + 9k)^2$.',
    explanation:
      '$(-4h - 9k)^2 = (-4h)^2 - 2(-4h)(9k) + (9k)^2 = 16h^2 + 72hk + 81k^2$. Since both terms are negative, their product is positive, giving $+72hk$!',
  },
  {
    id: 'ch3-q7',
    prompt:
      'If $(x + P)^2 - 9 \\equiv x(Qx + 10) - R$, where $P, Q,$ and $R$ are constants, find the value of $R$.',
    options: ['$R = 16$', '$R = -16$', '$R = -9$', '$R = 25$'],
    correctIndex: 1,
    hint: 'Expand $(x + P)^2 = x^2 + 2Px + P^2$, match the $x$-term to find $P$, then watch the minus sign in front of $R$!',
    explanation:
      '$\\text{L.H.S.} = x^2 + 2Px + (P^2 - 9)$ and $\\text{R.H.S.} = Qx^2 + 10x - R$. Comparing like terms gives $Q = 1$, $2P = 10 \\implies P = 5$, and $-R = P^2 - 9 = 25 - 9 = 16 \\implies R = -16$.',
  },
];
