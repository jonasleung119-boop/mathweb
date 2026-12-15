import type { WorkedExampleCardProps, CommonTrapCardProps, QuizQuestion } from '../../components';

export interface IndexLawFormulaItem {
  badge: string;
  title: string;
  formula: string;
  explanation: string;
  example: string;
}

export const INDEX_LAWS: IndexLawFormulaItem[] = [
  {
    badge: '§2.1A · Law 1',
    title: 'Product of Powers',
    formula: 'a^m \\times a^n = a^{m+n}',
    explanation:
      'To multiply powers with the **same base**, keep the base and **add** the indices. ($m, n$ are positive integers.)',
    example: '$3x^9 \\times 4x^{12} = (3 \\times 4)x^{9+12} = 12x^{21}$',
  },
  {
    badge: '§2.1B · Law 2',
    title: 'Quotient of Powers',
    formula:
      '\\frac{a^m}{a^n} = \\begin{cases} a^{m-n} & (m > n) \\\\[6pt] \\dfrac{1}{a^{n-m}} & (m < n) \\end{cases} \\quad (a \\neq 0)',
    explanation:
      'To divide powers with the **same base**, subtract the smaller index from the larger; keep the remaining power where the **larger index** sits.',
    example: '$12y^2 \\div (-6y^8) = -\\dfrac{12}{6y^{8-2}} = -\\dfrac{2}{y^6}$',
  },
  {
    badge: '§2.1C · Law 3',
    title: 'Power of a Power',
    formula: '(a^m)^n = a^{m \\times n}',
    explanation:
      'When a power is raised to another power, keep the base and **multiply** the indices together.',
    example: '$(x^2 \\cdot x^3)^2 = (x^5)^2 = x^{5 \\times 2} = x^{10}$',
  },
  {
    badge: '§2.1D · Law 4',
    title: 'Power of a Product',
    formula: '(ab)^n = a^n b^n',
    explanation:
      'Distribute the outside index to **every factor** inside the brackets — including numerical coefficients and $(-1)$ signs.',
    example: '$(-u^2 v^4)^6 = (-1)^6 (u^2)^6 (v^4)^6 = u^{12} v^{24}$',
  },
  {
    badge: '§2.1D · Law 5',
    title: 'Power of a Quotient',
    formula: '\\left(\\frac{a}{b}\\right)^n = \\frac{a^n}{b^n} \\quad (b \\neq 0)',
    explanation:
      'Raise both the **numerator** and the **denominator** separately to the $n$-th power.',
    example: '$\\left(\\dfrac{-2}{b}\\right)^3 = \\dfrac{(-2)^3}{b^3} = -\\dfrac{8}{b^3}$',
  },
  {
    badge: 'Sign Rule',
    title: 'Negative Base vs. Negative Power',
    formula:
      '(-a)^n = \\begin{cases} +a^n & (n \\text{ even}) \\\\ -a^n & (n \\text{ odd}) \\end{cases}, \\qquad -a^n = -(a^n)',
    explanation:
      'Brackets determine whether the minus sign is repeated. Without brackets, only $a$ is raised to the power $n$.',
    example: '$(-4)^2 = 16,\\quad (-5)^3 = -125,\\quad -2^4 = -16$',
  },
];

export const CH2_WORKED_EXAMPLES: Omit<WorkedExampleCardProps, 'className'>[] = [
  {
    number: '1',
    title: '§2.1B · Dividing Multi-Variable Powers (WS 2A Ex. 4b)',
    problem: 'Simplify $12x^2 y \\div (-4xy^3)$.',
    steps: [
      {
        label: 'Write as a Fraction',
        math: '\\frac{12x^2 y}{-4xy^3}',
        note: 'Rewrite division as a single fraction so matching bases line up vertically.',
      },
      {
        label: 'Separate Coefficients & Bases',
        math: '-\\frac{12}{4} \\times \\frac{x^2}{x^1} \\times \\frac{y^1}{y^3}',
        note: 'Remember a bare variable like $x$ or $y$ has an implicit index of $1$.',
      },
      {
        label: 'Apply Quotient Law',
        math: '-3 \\times x^{2-1} \\times \\frac{1}{y^{3-1}} = -\\frac{3x}{y^2}',
        note: 'For $x$, $2 > 1$ so $x$ stays in the numerator. For $y$, $1 < 3$ so $y^{3-1} = y^2$ stays in the denominator.',
      },
    ],
    finalAnswer: '-\\frac{3x}{y^2}',
    instantDrill: {
      problem: 'Simplify $63e^5 f^7 \\div (7e^{12} f^3)$. (WS 2A Instant Drill 4b)',
      hint: 'Divide $63 \\div 7$ first, then compare indices for $e$ ($5 < 12$) and $f$ ($7 > 3$) separately.',
      steps: [
        '$\\dfrac{63e^5 f^7}{7e^{12} f^3} = \\dfrac{9 f^{7-3}}{e^{12-5}}$',
        '$= \\dfrac{9f^4}{e^7}$',
      ],
      answer: '\\frac{9f^4}{e^7}',
    },
  },
  {
    number: '2',
    title: '§2.1C–D · Combining Index Laws (WS 2A Ex. 8b)',
    problem: 'Simplify $\\dfrac{x^2 y^9}{(x^3 y^2)^4}$.',
    steps: [
      {
        label: 'Expand the Bracket in the Denominator',
        math: '(x^3 y^2)^4 = (x^3)^4 (y^2)^4 = x^{3 \\times 4} y^{2 \\times 4} = x^{12} y^8',
        note: 'Apply Law 4 $(ab)^n = a^n b^n$ and Law 3 $(a^m)^n = a^{mn}$ to clear the brackets first.',
      },
      {
        label: 'Rewrite the Fraction',
        math: '\\frac{x^2 y^9}{x^{12} y^8}',
        note: 'Now every base appears once on top and once on the bottom.',
      },
      {
        label: 'Cancel Common Powers',
        math: '\\frac{y^{9-8}}{x^{12-2}} = \\frac{y}{x^{10}}',
        note: 'For $x$: $12 > 2$ leaves $x^{10}$ below. For $y$: $9 > 8$ leaves $y^1 = y$ above.',
      },
    ],
    finalAnswer: '\\frac{y}{x^{10}}',
    instantDrill: {
      problem: 'Simplify $\\dfrac{a^9 b^4}{(a^3 b)^5}$. (WS 2A Instant Drill 8b)',
      hint: 'Expand $(a^3 b)^5 = (a^3)^5 b^5 = a^{15} b^5$ first, then compare top and bottom powers.',
      steps: [
        '$\\dfrac{a^9 b^4}{(a^3 b)^5} = \\dfrac{a^9 b^4}{a^{15} b^5}$',
        '$= \\dfrac{1}{a^{15-9} b^{5-4}} = \\dfrac{1}{a^6 b}$',
      ],
      answer: '\\frac{1}{a^6 b}',
    },
  },
  {
    number: '3',
    title: '§2.2 · Degree, Arrangement & Evaluation (WS 2B Ex. 2)',
    problem:
      'Consider the polynomial $x + 2x^2 - x^3 + 1$.\n**(a)** State its degree and constant term.\n**(b)** Arrange its terms in descending powers of $x$.\n**(c)** Find its value when $x = -2$.',
    steps: [
      {
        label: 'Read Degree & Constant Term',
        math: '\\text{Term degrees: } x\\;(1),\\; 2x^2\\;(2),\\; -x^3\\;(3),\\; +1\\;(0)',
        note: 'The highest term degree is $3$, so the polynomial has **degree** $3$. The term with no variable is the **constant term** $+1$.',
      },
      {
        label: 'Order in Descending Powers of x',
        math: '-x^3 + 2x^2 + x + 1',
        note: 'Carry each term’s sign with it as you order from $x^3$ down to $x^0$.',
      },
      {
        label: 'Substitute x = -2 Using Brackets',
        math: '-(-2)^3 + 2(-2)^2 + (-2) + 1 = -(-8) + 2(4) - 2 + 1 = 8 + 8 - 2 + 1 = 15',
        note: 'Always wrap negative substitutions in brackets: $(-2)^3 = -8$, so $-(-2)^3 = +8$, and $(-2)^2 = +4$.',
      },
    ],
    finalAnswer:
      '\\text{(a) Degree } 3,\\; \\text{constant } 1 \\quad\\text{(b) } -x^3 + 2x^2 + x + 1 \\quad\\text{(c) } 15',
    instantDrill: {
      problem:
        'Arrange $y^3 + 2 - y^2 + 4y$ in descending powers of $y$, then evaluate it when $y = -1$. (WS 2B Instant Drill 2)',
      hint: 'Keep the minus sign attached to $-y^2$, and wrap $(-1)$ in brackets when evaluating.',
      steps: [
        'Descending powers of $y$: $y^3 - y^2 + 4y + 2$',
        'When $y = -1$: $(-1)^3 - (-1)^2 + 4(-1) + 2 = -1 - 1 - 4 + 2 = -4$',
      ],
      answer: 'y^3 - y^2 + 4y + 2; \\quad \\text{value} = -4',
    },
  },
  {
    number: '4',
    title: '§2.3B · Subtracting Polynomials (WS 2C Ex. 3)',
    problem: 'Simplify $(3x^3 + 8x^2 + 17) - (5x^2 + 11x - 9)$.',
    steps: [
      {
        label: 'Remove Brackets Carefully',
        math: '3x^3 + 8x^2 + 17 - 5x^2 - 11x + 9',
        note: 'The minus sign in front of the second bracket flips **every** sign inside: $+5x^2 \\to -5x^2$, $+11x \\to -11x$, and $-9 \\to +9$.',
      },
      {
        label: 'Group Like Terms',
        math: '3x^3 + (8x^2 - 5x^2) - 11x + (17 + 9)',
        note: 'Collect terms with identical powers of $x$ in descending order.',
      },
      {
        label: 'Combine Like Terms',
        math: '3x^3 + 3x^2 - 11x + 26',
        note: 'Add/subtract the coefficients of each group.',
      },
    ],
    finalAnswer: '3x^3 + 3x^2 - 11x + 26',
    instantDrill: {
      problem: 'Simplify $(7p^3 - 10 - p^2) - (4p^3 - 14p + 6)$. (WS 2C Instant Drill 3)',
      hint: 'Watch the minus sign on $-14p$: subtracting $-14p$ becomes $+14p$.',
      steps: [
        '$= 7p^3 - 10 - p^2 - 4p^3 + 14p - 6$',
        '$= (7p^3 - 4p^3) - p^2 + 14p + (-10 - 6)$',
        '$= 3p^3 - p^2 + 14p - 16$',
      ],
      answer: '3p^3 - p^2 + 14p - 16',
    },
  },
  {
    number: '5',
    title: '§2.3D · Mixed Expansion & Subtraction (WS 2D Ex. 6)',
    problem: 'Expand and simplify $(5x + 8 - x^2) - (x + 7)(2x - 3)$.',
    steps: [
      {
        label: 'Expand the Product Inside Brackets First',
        math: '(x + 7)(2x - 3) = (x + 7)(2x) - (x + 7)(3) = 2x^2 + 14x - 3x - 21 = 2x^2 + 11x - 21',
        note: 'Never drop the protective brackets around a product that follows a minus sign!',
      },
      {
        label: 'Substitute Back & Distribute the Minus Sign',
        math: '(5x + 8 - x^2) - (2x^2 + 11x - 21) = 5x + 8 - x^2 - 2x^2 - 11x + 21',
        note: 'Flip every sign inside $(2x^2 + 11x - 21)$ when removing the brackets.',
      },
      {
        label: 'Group & Combine Like Terms',
        math: '(-x^2 - 2x^2) + (5x - 11x) + (8 + 21) = -3x^2 - 6x + 29',
        note: 'Write the final polynomial cleanly in descending powers of $x$.',
      },
    ],
    finalAnswer: '-3x^2 - 6x + 29',
    instantDrill: {
      problem: 'Expand and simplify $(6y + 2y^2 - 11) + (y + 4)(3y - 8)$. (WS 2D Instant Drill 6)',
      hint: 'Expand $(y + 4)(3y - 8)$ first, then combine $y^2$, $y$, and constant terms.',
      steps: [
        '$(y + 4)(3y - 8) = 3y^2 + 12y - 8y - 32 = 3y^2 + 4y - 32$',
        '$(6y + 2y^2 - 11) + (3y^2 + 4y - 32) = (2y^2 + 3y^2) + (6y + 4y) + (-11 - 32)$',
        '$= 5y^2 + 10y - 43$',
      ],
      answer: '5y^2 + 10y - 43',
    },
  },
  {
    number: '6',
    title: '§2.4B–C · Common Factor & Grouping Terms (WS 2E Ex. 6)',
    problem: 'Factorize $16u - 16v - 2cu + 2cv$ completely.',
    steps: [
      {
        label: 'Extract the Overall Common Factor First',
        math: '2(8u - 8v - cu + cv)',
        note: 'Always check if every term shares a numerical or variable factor! Here $\\text{HCF}(16, 16, 2, 2) = 2$.',
      },
      {
        label: 'Group into Two Pairs',
        math: '2\\big[8(u - v) - c(u - v)\\big]',
        note: 'Factor $8$ from $(8u - 8v)$ and $-c$ from $(-cu + cv)$ so both brackets match $(u - v)$. Notice $-c(-v) = +cv$!',
      },
      {
        label: 'Extract the Common Binomial Bracket',
        math: '2(u - v)(8 - c)',
        note: 'Quick check by expanding: $2(u - v)(8 - c) = 2(8u - cu - 8v + cv) = 16u - 16v - 2cu + 2cv$.',
      },
    ],
    finalAnswer: '$2(u - v)(8 - c)$',
    instantDrill: {
      problem: 'Factorize $6ax - 3ay + 6bx - 3by$ completely. (WS 2E Instant Drill 6)',
      hint: 'First pull out the overall numerical HCF $3$, then group the first two and last two terms.',
      steps: [
        '$= 3(2ax - ay + 2bx - by)$',
        '$= 3[a(2x - y) + b(2x - y)]$',
        '$= 3(2x - y)(a + b)$',
      ],
      answer: '$3(2x - y)(a + b)$',
    },
  },
];

export const CH2_COMMON_TRAPS: Omit<CommonTrapCardProps, 'className'>[] = [
  {
    title: 'Brackets Matter: (-2)⁶ vs. -2⁶',
    wrongLatex: '-2^6 = (-2)^6 = 64',
    wrongNote: 'Treating the minus sign outside as part of the repeated base.',
    rightLatex: '(-2)^6 = +64, \\qquad -2^6 = -(2^6) = -64',
    rightNote: 'With brackets, $(-2)$ is multiplied 6 times. Without brackets, only $2$ is raised to the 6th power.',
    why: 'In $-a^n$, index notation binds tighter than the unary minus sign, so $-a^n$ is **always negative** for $a > 0$, even when $n$ is even!',
  },
  {
    title: 'Multiplying Bases Means Adding Indices, Not Multiplying Them',
    wrongLatex: 'a^3 \\times a^4 = a^{3 \\times 4} = a^{12}',
    wrongNote: 'Confusing Product of Powers ($a^m \\times a^n$) with Power of a Power ($(a^m)^n$).',
    rightLatex: 'a^3 \\times a^4 = a^{3+4} = a^7, \\qquad (a^3)^4 = a^{3 \\times 4} = a^{12}',
    rightNote: 'Three $a$’s multiplied by four $a$’s gives seven $a$’s in a row — add the indices.',
    why: 'Only **multiply** indices when a single base has a nested exponent outside brackets, as in $(a^m)^n$.',
  },
  {
    title: 'Half-Distributing a Minus Sign Across Brackets',
    wrongLatex: '(5x + 2) - (x - 3) = 5x + 2 - x - 3 = 4x - 1',
    wrongNote: 'Flipping only the first term ($+x \\to -x$) and forgetting to flip $-3$.',
    rightLatex: '(5x + 2) - (x - 3) = 5x + 2 - x + 3 = 4x + 5',
    rightNote: 'Distribute $-1$ to **every** term inside the brackets: $-(-3) = +3$.',
    why: 'Think of $-(A - B)$ as $+(-1)(A - B) = -A + B$. Every term inside flips sign.',
  },
  {
    title: 'Dropping the Placeholder 1 (or Incomplete Factorization)',
    wrongLatex: '3x + 3 = 3(x) \\quad \\text{or} \\quad 6p^4 + 12p^3 - 6p^2 = 6p^2(p^2 + 2p)',
    wrongNote: 'Deleting a term completely when the entire term is extracted as the common factor.',
    rightLatex: '3x + 3 = 3(x + 1) \\quad \\text{and} \\quad 6p^4 + 12p^3 - 6p^2 = 6p^2(p^2 + 2p - 1)',
    rightNote: 'Dividing a term by itself leaves $1$ (or $-1$), never $0$.',
    why: 'Always check your factorization by expanding back mentally — if a term vanished, you dropped a $\\pm 1$!',
  },
];

export const CH2_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'ch2-q1',
    prompt: 'Simplify $\\dfrac{(2a^3)^4}{4a^7}$.',
    options: ['$2a^5$', '$4a^5$', '$4a^0$', '$\\dfrac{4}{a^5}$'],
    correctIndex: 1,
    hint: 'Apply Law 4 and Law 3 to the numerator first: remember to raise the coefficient $2$ to the 4th power too!',
    explanation:
      '$(2a^3)^4 = 2^4 (a^3)^4 = 16a^{12}$. Dividing by $4a^7$ gives $\\dfrac{16}{4} a^{12-7} = 4a^5$.',
  },
  {
    id: 'ch2-q2',
    prompt: 'Simplify $-(-h^2 k^3)^5$.',
    options: ['$-h^{10} k^{15}$', '$h^7 k^8$', '$h^{10} k^{15}$', '$-h^7 k^8$'],
    correctIndex: 2,
    hint: 'Evaluate $(-1)^5$ inside the brackets first (odd power keeps it negative), then apply the outer minus sign.',
    explanation:
      '$(-h^2 k^3)^5 = (-1)^5 (h^2)^5 (k^3)^5 = -h^{10} k^{15}$. Applying the outer minus sign gives $-(-h^{10} k^{15}) = h^{10} k^{15}$.',
  },
  {
    id: 'ch2-q3',
    prompt:
      'Consider the polynomial $x^3 y^n + 6x^2 y^3 - 4$, where $n$ is a positive integer. If the degree of the polynomial is $7$, what is the value of $n$?',
    options: ['$n = 3$', '$n = 4$', '$n = 5$', '$n = 7$'],
    correctIndex: 1,
    hint: 'The degree of a multi-variable term is the **sum** of all its variable indices. Compare with $6x^2 y^3$ (degree $2 + 3 = 5$).',
    explanation:
      'Since $6x^2 y^3$ has degree $2 + 3 = 5$ and $-4$ has degree $0$, the highest-degree term must be $x^3 y^n$ with degree $3 + n = 7$, so $n = 4$.',
  },
  {
    id: 'ch2-q4',
    prompt: 'Find the value of the polynomial $2x^2 - 5x + 6$ when $x = -2$.',
    options: ['$-12$', '$4$', '$24$', '$28$'],
    correctIndex: 2,
    hint: 'Wrap $-2$ in brackets: $2(-2)^2 - 5(-2) + 6$. Remember $(-2)^2 = +4$ and $-5(-2) = +10$.',
    explanation:
      'Substituting $x = -2$ gives $2(-2)^2 - 5(-2) + 6 = 2(4) + 10 + 6 = 8 + 10 + 6 = 24$.',
  },
  {
    id: 'ch2-q5',
    prompt:
      'Simplify $(4y^2 - 12 + 3y) - (4y^3 - 13y^2 - 7y)$ and arrange the result in descending powers of $y$.',
    options: [
      '$-4y^3 + 17y^2 + 10y - 12$',
      '$-4y^3 - 9y^2 - 4y - 12$',
      '$4y^3 + 17y^2 + 10y - 12$',
      '$-4y^3 + 17y^2 - 4y - 12$',
    ],
    correctIndex: 0,
    hint: 'Distribute the minus sign to all three terms inside $(4y^3 - 13y^2 - 7y)$ before grouping like terms.',
    explanation:
      '$4y^2 - 12 + 3y - 4y^3 + 13y^2 + 7y = -4y^3 + (4 + 13)y^2 + (3 + 7)y - 12 = -4y^3 + 17y^2 + 10y - 12$.',
  },
  {
    id: 'ch2-q6',
    prompt: 'Expand and simplify $(4x - 3y)(6x + 5y)$.',
    options: [
      '$24x^2 - 15y^2$',
      '$24x^2 + 38xy - 15y^2$',
      '$24x^2 - 2xy - 15y^2$',
      '$24x^2 + 2xy - 15y^2$',
    ],
    correctIndex: 3,
    hint: 'Use the distributive law to get all 4 partial products, then combine the two $xy$ middle terms.',
    explanation:
      '$(4x - 3y)(6x + 5y) = 24x^2 + 20xy - 18xy - 15y^2 = 24x^2 + 2xy - 15y^2$.',
  },
  {
    id: 'ch2-q7',
    prompt: 'Factorize $9ac - 2bd - 3ad + 6bc$ completely.',
    options: [
      '$(3c + d)(3a - 2b)$',
      '$(3c - d)(3a + 2b)$',
      '$(3c - d)(3a - 2b)$',
      '$3(3ac - ad) + 2(3bc - bd)$',
    ],
    correctIndex: 1,
    hint: 'Rearrange the terms to put $a$-terms together and $b$-terms together: $(9ac - 3ad) + (6bc - 2bd)$.',
    explanation:
      'Rearranging gives $(9ac - 3ad) + (6bc - 2bd) = 3a(3c - d) + 2b(3c - d) = (3c - d)(3a + 2b)$.',
  },
];
