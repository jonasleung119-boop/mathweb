// Symbolic Algebraic Engine for the Apple-Style Change of Subject Simulator
// Supports terms, multiplier chips, top/bottom fraction bays, sign-flipping,
// cutting/joining multipliers, expanding brackets, factorizing common subject,
// combining like terms, side-swapping, numerical equivalence checks, and guidance.

export type SideKey = 'L' | 'R';
export type BayLevel = 'top' | 'den';

export type FactorNode =
  | { kind: 'num'; n: number }
  | { kind: 'var'; name: string }
  | { kind: 'group'; terms: TermNode[] };

export interface TermNode {
  id: string;
  coef: number;
  factors: FactorNode[];
  cut: boolean;
  pendingFrom: SideKey | null;
}

export interface SideNode {
  top: TermNode[];
  den: FactorNode[];
}

export interface EquationState {
  L: SideNode;
  R: SideNode;
}

export type DragItemRef =
  | { type: 'term'; side: SideKey; id: string }
  | { type: 'chip'; side: SideKey; id: string; chip: number }
  | { type: 'den'; side: SideKey; index: number };

export interface MoveResult {
  ok: boolean;
  state?: EquationState;
  msg: string;
  noop?: boolean;
  code?: string;
}

export interface LatexHighlight {
  target: string;
  hl: 'color' | 'underline';
  color?: string;
}

export interface MissionHint {
  q: string;
  A: string;
  B: string;
  correct: 'A' | 'B';
  fbA: string;
  fbB: string;
}

export interface SimulatorMission {
  id: string;
  level: 1 | 2 | 3 | 4;
  tierLabel: string;
  par: number;
  boss?: boolean;
  eq: string;
  target: string;
  answer: string;
  hint: MissionHint;
}

export const SIMULATOR_MISSIONS: SimulatorMission[] = [
  {
    id: '1.1',
    level: 1,
    tierLabel: 'Guided Basics',
    par: 3,
    eq: 'y = 2x + 6',
    target: 'x',
    answer: '(y - 6)/2',
    hint: {
      q: 'What is the best first move to make $x$ the subject of $y = 2x + 6$?',
      A: 'Move $+6$ to the left side, where it becomes $-6$.',
      B: 'Move the $2$ to the left side first.',
      correct: 'A',
      fbA: 'Right! The $2$ multiplies only $x$, not the whole right side, so $+6$ must cross first. Then $2$ multiplies the whole side and can move to the bottom.',
      fbB: 'Not yet. The $2$ multiplies only $x$ while $+6$ is still there. Undo addition/subtraction first: move $+6$ before dividing by $2$.',
    },
  },
  {
    id: '1.2',
    level: 1,
    tierLabel: 'Guided Basics',
    par: 3,
    eq: 'A = 5B - 8',
    target: 'B',
    answer: '(A + 8)/5',
    hint: {
      q: 'How does $-8$ change when it crosses $=$?',
      A: 'It becomes $+8$ on the left side.',
      B: 'It stays $-8$ on the left side.',
      correct: 'A',
      fbA: 'Spot on! Transposing a term across $=$ reverses its sign: $A + 8 = 5B$.',
      fbB: 'Careful — moving an added or subtracted term across $=$ flips its sign, so $-8$ becomes $+8$.',
    },
  },
  {
    id: '1.3',
    level: 1,
    tierLabel: 'Guided Basics',
    par: 3,
    eq: 'v = u + at',
    target: 'a',
    answer: '(v - u)/t',
    hint: {
      q: 'To make $a$ the subject of $v = u + at$, what must happen to $t$?',
      A: 'Move $u$ away first, then Cut $at$ and move $t$ to the bottom of the left side.',
      B: 'Move $at$ across together without cutting.',
      correct: 'A',
      fbA: 'Excellent! $t$ multiplies $a$, so it crosses to the denominator as $\\div t$: $\\dfrac{v-u}{t} = a$.',
      fbB: 'Moving $at$ as a whole term only gives $v - at = u$. Use Cut to separate $a$ and $t$ into multiplier chips first.',
    },
  },
  {
    id: '2.1',
    level: 2,
    tierLabel: 'Fractions & Multi-Term',
    par: 3,
    eq: 'P = 3Q + 4R',
    target: 'Q',
    answer: '(P - 4R)/3',
    hint: {
      q: '$Q$ is inside $3Q$. What should move first?',
      A: 'The term $+4R$.',
      B: 'The multiplier $3$.',
      correct: 'A',
      fbA: 'Correct! Once $+4R$ moves across, $3$ multiplies the entire right side and can cross to the bottom.',
      fbB: 'Not yet — while $+4R$ is present, $3$ multiplies only $Q$, not the whole right side.',
    },
  },
  {
    id: '2.2',
    level: 2,
    tierLabel: 'Fractions & Multi-Term',
    par: 3,
    eq: 'K = (m + n)/5',
    target: 'm',
    answer: '5K - n',
    hint: {
      q: 'In $K = \\dfrac{m + n}{5}$, which move comes first?',
      A: 'Move $+n$ to the left side.',
      B: 'Move the bottom $5$ to the top of the left side.',
      correct: 'B',
      fbA: 'Blocked! $+n$ is locked inside the numerator because the whole top is divided by $5$. Clear the fraction first.',
      fbB: 'Yes! $\\div 5$ on the right becomes $\\times 5$ on the left: $5K = m + n$.',
    },
  },
  {
    id: '2.3',
    level: 2,
    tierLabel: 'Fractions & Multi-Term',
    par: 4,
    eq: 'y = (2x - z)/3',
    target: 'x',
    answer: '(3y + z)/2',
    hint: {
      q: 'After clearing the denominator $3$ to get $3y = 2x - z$, what comes next?',
      A: 'Move $-z$ to the left side so it becomes $+z$.',
      B: 'Move the multiplier $2$ to the bottom of the left side.',
      correct: 'A',
      fbA: 'Exactly! Then $2x$ stands alone and you can Cut $2x$ and send $2$ to the bottom.',
      fbB: 'Watch out — while $-z$ is still on the right, $2$ multiplies only $x$, not the whole side.',
    },
  },
  {
    id: '3.1',
    level: 3,
    tierLabel: 'Subject Appears Twice',
    par: 6,
    eq: 'a = (y + 2)/(y - x)',
    target: 'y',
    answer: '(ax + 2)/(a - 1)',
    hint: {
      q: '$y$ appears in both the numerator and denominator. What is Step 1?',
      A: 'Move the bottom $(y - x)$ to the top of the left side.',
      B: 'Cancel $y$ from the top and bottom.',
      correct: 'A',
      fbA: 'Perfect! Clear the fraction first to get $a(y - x) = y + 2$, then Expand, group $y$ terms, and Factor.',
      fbB: 'Never cancel terms! $y$ is added/subtracted, not a common factor of the numerator and denominator.',
    },
  },
  {
    id: '3.2',
    level: 3,
    tierLabel: 'Subject Appears Twice',
    par: 6,
    eq: 'k = (3p + 1)/(p - 2)',
    target: 'p',
    answer: '(2k + 1)/(k - 3)',
    hint: {
      q: 'Once you expand to $kp - 2k = 3p + 1$, how should you organize the terms?',
      A: 'Collect all terms containing $p$ on one side and all other terms on the opposite side.',
      B: 'Divide both sides by $p$.',
      correct: 'A',
      fbA: 'Spot on! Gathering $kp - 3p = 2k + 1$ lets you use Factor to write $p(k - 3) = 2k + 1$.',
      fbB: 'Dividing by $p$ puts $p$ into denominators of terms without $p$ — collect all $p$ terms together instead.',
    },
  },
  {
    id: '3.3',
    level: 3,
    tierLabel: 'Subject Appears Twice',
    par: 6,
    eq: 'x = (y + a)/(y - b)',
    target: 'y',
    answer: '(bx + a)/(x - 1)',
    hint: {
      q: 'When you factor out $y$ from $xy - y$, what remains inside the brackets?',
      A: '$(x - 1)$, because $-y = -1 \\times y$.',
      B: '$x$, because $y$ disappears completely.',
      correct: 'A',
      fbA: 'Yes! $-y$ always leaves $-1$ behind: $xy - y = y(x - 1)$.',
      fbB: 'Classic trap! Since $-y = (-1)y$, extracting $y$ leaves $(x - 1)$, never just $x$.',
    },
  },
  {
    id: 'BOSS',
    level: 4,
    tierLabel: 'Challenge Boss',
    par: 17,
    boss: true,
    eq: '(p + 2)/(p - 3) = (q + 1)/(q - 1)',
    target: 'p',
    answer: '(5q + 1)/2',
    hint: {
      q: 'Both sides are fractions and $p$ appears twice. What is the safest opening move?',
      A: 'Clear both fractions by moving each denominator across to the opposite top.',
      B: 'Cancel $p$ from the left fraction.',
      correct: 'A',
      fbA: 'Right! Cross-multiplying gives $(q - 1)(p + 2) = (p - 3)(q + 1)$. Expand both sides, then notice $pq$ appears on both sides so it cancels when combined!',
      fbB: 'Never cancel terms inside sums like $p + 2$ and $p - 3$. Clear both denominators first.',
    },
  },
];

let uidCounter = 1;
const nid = () => `t${uidCounter++}`;
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const otherSide = (s: SideKey): SideKey => (s === 'L' ? 'R' : 'L');
const sideWord = (s: SideKey): string => (s === 'L' ? 'left' : 'right');
const byName = (a: FactorNode, b: FactorNode): number => {
  const an = a.kind === 'var' ? a.name : '';
  const bn = b.kind === 'var' ? b.name : '';
  return an.localeCompare(bn);
};

// ---------------------------------------------------------------------------
// Tokenizer & Parser
// ---------------------------------------------------------------------------

type Tok = { t: 'num'; v: number } | { t: 'var'; v: string } | { t: '+' | '-' | '(' | ')' | '/' };

function tokenize(src: string): Tok[] {
  const s = src.replace(/−/g, '-');
  const out: Tok[] = [];
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    if (c === ' ') {
      i++;
      continue;
    }
    if (/\d/.test(c)) {
      let j = i;
      while (j < s.length && /\d/.test(s[j])) j++;
      out.push({ t: 'num', v: Number(s.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      out.push({ t: 'var', v: c });
      i++;
      continue;
    }
    if (c === '+' || c === '-' || c === '(' || c === ')' || c === '/') {
      out.push({ t: c });
      i++;
      continue;
    }
    throw new Error(`Unexpected "${c}" in ${src}`);
  }
  return out;
}

export function parseSide(src: string): SideNode {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const eat = <T extends Tok['t']>(t: T): Extract<Tok, { t: T }> => {
    if (!toks[p] || toks[p].t !== t) throw new Error(`Expected ${t} in ${src}`);
    return toks[p++] as Extract<Tok, { t: T }>;
  };
  const isSign = () => Boolean(peek() && (peek().t === '+' || peek().t === '-'));

  function eatSign(): number {
    const tok = toks[p++];
    if (!tok || (tok.t !== '+' && tok.t !== '-')) throw new Error(`Expected sign in ${src}`);
    return tok.t === '-' ? -1 : 1;
  }

  function expr(): TermNode[] {
    const terms: TermNode[] = [];
    let sign = 1;
    if (isSign()) sign = eatSign();
    terms.push(term(sign));
    while (isSign()) {
      terms.push(term(eatSign()));
    }
    return terms;
  }

  function term(sign: number): TermNode {
    let coef = 1;
    let any = false;
    const factors: FactorNode[] = [];
    if (peek() && peek().t === 'num') {
      coef = eat('num').v;
      any = true;
    }
    while (peek() && (peek().t === 'var' || peek().t === '(')) {
      any = true;
      if (peek().t === 'var') {
        factors.push({ kind: 'var', name: eat('var').v });
      } else {
        eat('(');
        const g = expr();
        eat(')');
        factors.push({ kind: 'group', terms: g });
      }
    }
    if (!any) throw new Error(`Empty term in ${src}`);
    return normTerm({ id: nid(), coef: sign * coef, factors, cut: false, pendingFrom: null });
  }

  let top = expr();
  let den: FactorNode[] = [];
  if (peek() && peek().t === '/') {
    eat('/');
    den = termToFactors(term(1));
  }
  if (p !== toks.length) throw new Error(`Could not parse ${src}`);
  const only = top.length === 1 ? top[0] : null;
  if (only && only.coef === 1 && only.factors.length === 1 && only.factors[0].kind === 'group') {
    top = only.factors[0].terms;
  }
  return { top, den: normDen(den) };
}

export function parseEquation(src: string): EquationState {
  const parts = src.split('=');
  if (parts.length !== 2) throw new Error(`Need exactly one "=" in ${src}`);
  return { L: parseSide(parts[0]), R: parseSide(parts[1]) };
}

// ---------------------------------------------------------------------------
// Normal Forms & Factor Chips
// ---------------------------------------------------------------------------

export function chips(t: TermNode): FactorNode[] {
  const c: FactorNode[] = [];
  if (t.coef !== 1 || t.factors.length === 0) c.push({ kind: 'num', n: t.coef });
  t.factors.forEach((f) => c.push(f));
  return c;
}

function normTerm(t: TermNode): TermNode {
  const vars = t.factors.filter((f) => f.kind === 'var').sort(byName);
  const groups = t.factors.filter((f) => f.kind === 'group');
  t.factors = [...vars, ...groups];
  if (chips(t).length < 2) t.cut = false;
  return t;
}

function normDen(den: FactorNode[]): FactorNode[] {
  let n = 1;
  const rest: FactorNode[] = [];
  den.forEach((f) => {
    if (f.kind === 'num') n *= f.n;
    else rest.push(f);
  });
  const vars = rest.filter((f) => f.kind === 'var').sort(byName);
  const groups = rest.filter((f) => f.kind === 'group');
  return (n !== 1 ? [{ kind: 'num', n } as FactorNode] : []).concat(vars, groups);
}

function termToFactors(t: TermNode): FactorNode[] {
  return chips(t)
    .filter((f) => !(f.kind === 'num' && f.n === 1))
    .map((f) => clone(f));
}

const oneTerm = (): TermNode =>
  normTerm({ id: nid(), coef: 1, factors: [], cut: false, pendingFrom: null });

// ---------------------------------------------------------------------------
// LaTeX Formatting
// ---------------------------------------------------------------------------

function varL(name: string, o?: LatexHighlight): string {
  if (!o || name !== o.target) return name;
  return o.hl === 'color'
    ? `\\textcolor{${o.color || '#30d158'}}{${name}}`
    : `\\underline{${name}}`;
}

export function factorL(f: FactorNode, o?: LatexHighlight): string {
  if (f.kind === 'num') return f.n < 0 ? `-${-f.n}` : String(f.n);
  if (f.kind === 'var') return varL(f.name, o);
  return `\\left(${sumL(f.terms, o)}\\right)`;
}

function bodyL(t: TermNode, o?: LatexHighlight): string {
  const a = Math.abs(t.coef);
  const head = a !== 1 || t.factors.length === 0 ? String(a) : '';
  return head + t.factors.map((f) => factorL(f, o)).join('');
}

export function termL(t: TermNode, o?: LatexHighlight, leading = false): string {
  if (t.coef < 0) return `-${bodyL(t, o)}`;
  return (leading ? '' : '+') + bodyL(t, o);
}

export const tL = (t: TermNode, o?: LatexHighlight): string => termL(t, o, false);

export function sumL(terms: TermNode[], o?: LatexHighlight): string {
  if (!terms.length) return '0';
  return terms
    .map((t, i) => (i === 0 ? termL(t, o, true) : (t.coef < 0 ? ' - ' : ' + ') + bodyL(t, o)))
    .join('');
}

export function denL(den: FactorNode[], o?: LatexHighlight): string {
  if (den.length === 1 && den[0].kind === 'group') return sumL(den[0].terms, o);
  return den.map((f) => factorL(f, o)).join('');
}

export function sideL(s: SideNode, o?: LatexHighlight): string {
  if (!s.den.length) return sumL(s.top, o);
  return `\\dfrac{${sumL(s.top, o)}}{${denL(s.den, o)}}`;
}

export function eqL(eq: EquationState, o?: LatexHighlight): string {
  return `${sideL(eq.L, o)} = ${sideL(eq.R, o)}`;
}

const plain = (latex: string) => latex.replace(/\\left|\\right/g, '');

// ---------------------------------------------------------------------------
// Queries & Numerical Verification
// ---------------------------------------------------------------------------

function factorHas(f: FactorNode, T: string): boolean {
  if (f.kind === 'var') return f.name === T;
  if (f.kind === 'group') return f.terms.some((t) => termHas(t, T));
  return false;
}

function termHas(t: TermNode, T: string): boolean {
  return t.factors.some((f) => factorHas(f, T));
}

export function sideHas(s: SideNode, T: string): boolean {
  return s.top.some((t) => termHas(t, T)) || s.den.some((f) => factorHas(f, T));
}

export function isAlone(s: SideNode, T: string): boolean {
  if (s.den.length || s.top.length !== 1) return false;
  const t = s.top[0];
  return t.coef === 1 && t.factors.length === 1 && t.factors[0].kind === 'var' && t.factors[0].name === T;
}

export function pendingTerm(eq: EquationState): { side: SideKey; t: TermNode } | null {
  for (const s of ['L', 'R'] as const) {
    const t = eq[s].top.find((x) => x.pendingFrom);
    if (t) return { side: s, t };
  }
  return null;
}

function likeKey(t: TermNode): string {
  return t.factors.map((f) => plain(factorL(f))).join('*');
}

function varsOf(eq: EquationState): string[] {
  const set = new Set<string>();
  const walkF = (f: FactorNode) => {
    if (f.kind === 'var') set.add(f.name);
    if (f.kind === 'group') f.terms.forEach(walkT);
  };
  const walkT = (t: TermNode) => t.factors.forEach(walkF);
  (['L', 'R'] as const).forEach((s) => {
    eq[s].top.forEach(walkT);
    eq[s].den.forEach(walkF);
  });
  return [...set];
}

function evalFactor(f: FactorNode, v: Record<string, number>): number {
  if (f.kind === 'num') return f.n;
  if (f.kind === 'var') return v[f.name];
  return f.terms.reduce((a, t) => a + evalTerm(t, v), 0);
}

function evalTerm(t: TermNode, v: Record<string, number>): number {
  return t.factors.reduce((a, f) => a * evalFactor(f, v), t.coef);
}

function evalSide(s: SideNode, v: Record<string, number>): number {
  const top = s.top.reduce((a, t) => a + evalTerm(t, v), 0);
  const den = s.den.reduce((a, f) => a * evalFactor(f, v), 1);
  return top / den;
}

function sameValues(a: SideNode, b: SideNode, names: string[]): boolean {
  let tested = 0;
  for (let k = 0; k < 40 && tested < 8; k++) {
    const v: Record<string, number> = {};
    names.forEach((n) => {
      v[n] = Math.round((1.3 + Math.random() * 8) * 100) / 100;
    });
    const x = evalSide(a, v);
    const y = evalSide(b, v);
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(y) > 1e9) continue;
    tested++;
    if (Math.abs(x - y) > 1e-7 * Math.max(1, Math.abs(y))) return false;
  }
  return tested > 0;
}

// ---------------------------------------------------------------------------
// Algebraic Moves
// ---------------------------------------------------------------------------

const ok = (state: EquationState, msg: string, noop = false): MoveResult => ({
  ok: true,
  state,
  msg,
  noop,
});
const no = (msg: string, code = 'blocked'): MoveResult => ({ ok: false, msg, code });

function guardPending(eq: EquationState, allowId?: string): MoveResult | null {
  const p = pendingTerm(eq);
  if (p && p.t.id !== allowId) {
    return no(
      `First tap the glowing card $${tL(p.t)}$ — it crossed $=$, so its sign must flip first.`,
      'pending'
    );
  }
  return null;
}

function findTerm(eq: EquationState, side: SideKey, id: string) {
  const i = eq[side].top.findIndex((t) => t.id === id);
  return { i, t: eq[side].top[i] as TermNode | undefined };
}

function multiplySide(S: SideNode, f: FactorNode) {
  if (!S.top.length) return;
  if (S.top.length === 1) {
    const t = S.top[0];
    if (f.kind === 'num') t.coef *= f.n;
    else t.factors.push(clone(f));
    normTerm(t);
    return;
  }
  const group: FactorNode = { kind: 'group', terms: S.top };
  S.top = [
    normTerm({
      id: nid(),
      coef: f.kind === 'num' ? f.n : 1,
      factors: f.kind === 'num' ? [group] : [clone(f), group],
      cut: false,
      pendingFrom: null,
    }),
  ];
}

export function moveCard(
  eq0: EquationState,
  ref: DragItemRef,
  toSide: SideKey,
  toLevel: BayLevel
): MoveResult {
  const eq = clone(eq0);
  const from = ref.side;
  const S = eq[from];
  const D = eq[toSide];

  if (ref.type === 'den') {
    const blocked = guardPending(eq);
    if (blocked) return blocked;
    const f = S.den[ref.index];
    if (!f) return no('That card is no longer there.');
    const fL = factorL(f);
    if (toSide === from) {
      if (toLevel === 'den') return ok(eq, '', true);
      return no('Moving a denominator card to the top of the **same** side changes the value. Cross $=$ instead.');
    }
    if (toLevel === 'den') {
      return no(
        `$${fL}$ divides the ${sideWord(from)} side. $\\div$ on one side becomes $\\times$ on the other — move it to the **top** of the ${sideWord(toSide)} side.`
      );
    }
    S.den.splice(ref.index, 1);
    multiplySide(D, f);
    return ok(
      eq,
      `Cleared denominator: $\\div ${fL}$ on the ${sideWord(from)} became $\\times ${fL}$ on the ${sideWord(toSide)}.`
    );
  }

  const { i, t } = findTerm(eq, from, ref.id);
  if (!t) return no('That card is no longer there.');
  const blocked = guardPending(eq, t.id);
  if (blocked) return blocked;

  if (ref.type === 'chip') {
    const ch = chips(t)[ref.chip];
    if (!ch) return no('That card is no longer there.');
    if (t.pendingFrom) return no('Tap the glowing card to flip its sign first.', 'pending');
    const cL = factorL(ch);
    if (toSide === from) {
      return no('Moving a multiplier within the same side changes its value. Cross $=$ to the other side instead.');
    }
    if (toLevel === 'top') {
      return no(
        `$${cL}$ is a **multiplier**, not an added term. $\\times$ crosses $=$ as $\\div$ — drop it into the **bottom** bay of the ${sideWord(toSide)} side.`
      );
    }
    if (S.top.length > 1) {
      const others = S.top
        .filter((x) => x !== t)
        .map((x) => `$${tL(x)}$`)
        .join(', ');
      return no(
        `$${cL}$ multiplies only $${termL(t, undefined, true)}$, not the whole ${sideWord(from)} side (${others} is still there). Move the other terms away first.`
      );
    }
    const hasNumChip = t.coef !== 1 || t.factors.length === 0;
    if (ch.kind === 'num') t.coef = 1;
    else t.factors.splice(ref.chip - (hasNumChip ? 1 : 0), 1);
    normTerm(t);
    D.den = normDen(D.den.concat([clone(ch)]));
    return ok(
      eq,
      `$\\times ${cL}$ on the ${sideWord(from)} became $\\div ${cL}$ on the ${sideWord(toSide)}. Multipliers keep their sign.`
    );
  }

  // Whole term
  if (t.pendingFrom && toLevel !== 'top') {
    return no('Tap the glowing card to flip its sign first.', 'pending');
  }
  const wL = termL(t, undefined, true);

  if (toSide === from) {
    if (toLevel === 'den') {
      return no('Moving a card from top to bottom on the **same** side changes its value. Cross $=$ instead.');
    }
    S.top.splice(i, 1);
    S.top.push(t);
    return ok(eq, '', true);
  }

  if (toLevel === 'top') {
    if (t.pendingFrom === toSide) {
      S.top.splice(i, 1);
      t.pendingFrom = null;
      D.top.push(t);
      return ok(eq, `$${tL(t)}$ returned to the ${sideWord(toSide)} side. Nothing changed.`);
    }
    if (S.den.length) {
      return no(
        `$${tL(t)}$ is locked inside a fraction divided by $${denL(S.den)}$. Clear the fraction first by moving $${denL(S.den)}$ across to the top.`
      );
    }
    if (D.den.length) {
      return no(
        `The ${sideWord(toSide)} side is a fraction, so a term cannot join it yet. Clear that denominator first.`
      );
    }
    S.top.splice(i, 1);
    t.cut = false;
    t.pendingFrom = from;
    D.top.push(t);
    return ok(eq, `$${tL(t)}$ crossed $=$. Now tap the glowing card to flip its sign!`);
  }

  // Whole term to bottom = divide by whole side
  if (S.top.length > 1) {
    return no(
      `$${tL(t)}$ is added/subtracted, so it is a **term**, not a multiplier of the whole side. Move terms across to the **top** bay.`
    );
  }
  if (t.coef === 1 && !t.factors.length) return no('Dividing by $1$ changes nothing.');
  S.top = [oneTerm()];
  D.den = normDen(D.den.concat(termToFactors(t)));
  return ok(eq, `$\\times ${wL}$ on the ${sideWord(from)} became $\\div ${wL}$ on the ${sideWord(toSide)}.`);
}

export function flipSign(eq0: EquationState, side: SideKey, id: string): MoveResult {
  const eq = clone(eq0);
  const { t } = findTerm(eq, side, id);
  if (!t) return no('That card is no longer there.');
  if (!t.pendingFrom) {
    return no(
      `Only a term that just crossed $=$ changes sign. $${tL(t)}$ has not crossed, so its sign stays.`,
      'noflip'
    );
  }
  const before = tL(t);
  t.coef = -t.coef;
  t.pendingFrom = null;
  return ok(eq, `Sign flipped: $${before} \\to ${tL(t)}$.`);
}

export function cutTerm(eq0: EquationState, side: SideKey, id: string): MoveResult {
  const eq = clone(eq0);
  const blocked = guardPending(eq);
  if (blocked) return blocked;
  const { t } = findTerm(eq, side, id);
  if (!t) return no('Cut works on top cards.');
  const cs = chips(t);
  if (cs.length < 2) {
    return no(`$${termL(t, undefined, true)}$ is already a single factor, so there is nothing to cut.`);
  }
  t.cut = !t.cut;
  if (t.cut) {
    return ok(
      eq,
      `Cut into multipliers: $${termL(t, undefined, true)} = ${cs.map((c) => factorL(c)).join(' \\times ')}$.`
    );
  }
  return ok(eq, `Joined back into $${termL(t, undefined, true)}$.`);
}

export function expandTerm(eq0: EquationState, side: SideKey, id: string): MoveResult {
  const eq = clone(eq0);
  const blocked = guardPending(eq);
  if (blocked) return blocked;
  const { i, t } = findTerm(eq, side, id);
  if (!t) return no('Expand works on top cards with brackets, e.g. $a(y - x)$.');
  const gi = t.factors.findIndex((f) => f.kind === 'group');
  if (gi < 0) return no(`There are no brackets in $${termL(t, undefined, true)}$ to expand.`);
  const g = t.factors[gi];
  if (g.kind !== 'group') return no('No brackets found.');
  const rest = t.factors.filter((_, k) => k !== gi);
  const terms = g.terms.map((u) =>
    normTerm({
      id: nid(),
      coef: t.coef * u.coef,
      factors: clone(rest).concat(clone(u.factors)),
      cut: false,
      pendingFrom: null,
    })
  );
  eq[side].top.splice(i, 1, ...terms);
  return ok(eq, `Expanded: $${termL(t, undefined, true)} = ${sumL(terms)}$.`);
}

export function factorizeSide(eq0: EquationState, side: SideKey, target: string): MoveResult {
  const eq = clone(eq0);
  const blocked = guardPending(eq);
  if (blocked) return blocked;
  const S = eq[side];
  if (S.top.length < 2) {
    return no('Factor requires two or more terms on the same side, e.g. $ay - y$.');
  }
  const has = (t: TermNode, v: string) => t.factors.some((f) => f.kind === 'var' && f.name === v);
  const firstVars = S.top[0].factors
    .filter((f): f is { kind: 'var'; name: string } => f.kind === 'var')
    .map((f) => f.name);
  const common = [...new Set(firstVars)].filter((v) => S.top.every((t) => has(t, v)));
  if (!common.length) {
    return no(
      `These terms share no common variable. Group all terms containing $${target}$ on one side and move other terms away first.`
    );
  }
  const v = common.includes(target) ? target : common[0];
  const before = sumL(S.top);
  const rem = S.top.map((t) => {
    const r = clone(t);
    const idx = r.factors.findIndex((f) => f.kind === 'var' && f.name === v);
    if (idx >= 0) r.factors.splice(idx, 1);
    r.id = nid();
    r.cut = false;
    return normTerm(r);
  });
  S.top = [
    normTerm({
      id: nid(),
      coef: 1,
      factors: [{ kind: 'var', name: v }, { kind: 'group', terms: rem }],
      cut: false,
      pendingFrom: null,
    }),
  ];
  return ok(eq, `Extracted common factor $${v}$: $${before} = ${sumL(S.top)}$.`);
}

export function combineTerms(eq0: EquationState, side: SideKey, idA: string, idB: string): MoveResult {
  const eq = clone(eq0);
  const blocked = guardPending(eq);
  if (blocked) return blocked;
  const S = eq[side];
  const a = S.top.find((t) => t.id === idA);
  const b = S.top.find((t) => t.id === idB);
  if (!a || !b) return no('That card is no longer there.');
  if (likeKey(a) !== likeKey(b)) {
    return no(`$${tL(a)}$ and $${tL(b)}$ are unlike terms, so they cannot be combined.`);
  }
  const before = sumL([b, a]);
  b.coef += a.coef;
  S.top = S.top.filter((t) => t !== a);
  if (b.coef === 0) S.top = S.top.filter((t) => t !== b);
  else {
    b.cut = false;
    normTerm(b);
  }
  return ok(eq, `Combined like terms: $${before} = ${b.coef === 0 ? '0' : termL(b, undefined, true)}$.`);
}

export function swapSides(eq0: EquationState): MoveResult {
  const blocked = guardPending(eq0);
  if (blocked) return blocked;
  const eq = clone(eq0);
  return ok({ L: eq.R, R: eq.L }, 'Swapped both sides ($A = B \\iff B = A$). No signs change.');
}

export function checkSubject(eq: EquationState, q: SimulatorMission): MoveResult {
  const T = q.target;
  if (pendingTerm(eq)) {
    return no('A card still needs its sign flipped! Tap the glowing card first.', 'pending');
  }
  const inL = sideHas(eq.L, T);
  const inR = sideHas(eq.R, T);
  if (isAlone(eq.R, T) && !inL) {
    return no(`$${T}$ is isolated on the right! Press **Swap Sides** to put the subject on the left.`, 'swap');
  }
  if (inL && inR) {
    return no(`$${T}$ still appears on both sides. Collect all $${T}$ terms on one side.`, 'both');
  }
  if (!isAlone(eq.L, T)) {
    return no(
      `The left side must be $${T}$ completely alone (no coefficient, extra term, or denominator). Right now it is $${sideL(eq.L)}$.`,
      'notalone'
    );
  }
  const otherVars = varsOf(parseEquation(q.eq)).filter((v) => v !== T);
  if (!sameValues(eq.R, parseSide(q.answer), otherVars)) {
    return no('The rearranged right side is not algebraically equivalent to the original formula.', 'mismatch');
  }
  return ok(eq, `Mission cleared! $${T}$ is now the subject.`);
}

export function adviseNextStep(eq: EquationState, T: string): string {
  const p = pendingTerm(eq);
  if (p) return `Tap the glowing card $${tL(p.t)}$ to flip its sign after crossing $=$.`;
  const inL = sideHas(eq.L, T);
  const inR = sideHas(eq.R, T);
  if (isAlone(eq.L, T) && !inR) return `$${T}$ is completely alone on the left! Click **Check Answer**.`;
  if (isAlone(eq.R, T) && !inL) return `$${T}$ is alone on the right. Click **Swap Sides**, then **Check Answer**.`;

  for (const s of ['L', 'R'] as const) {
    if (sideHas(eq[s], T) && eq[s].den.length) {
      return `Clear the fraction: move denominator $${denL(eq[s].den.slice(0, 1))}$ to the **top** of the ${sideWord(otherSide(s))} side ($\\div$ becomes $\\times$).`;
    }
  }
  for (const s of ['L', 'R'] as const) {
    const t = eq[s].top.find((x) => x.factors.some((f) => f.kind === 'group' && factorHas(f, T)));
    if (t) return `Remove the brackets: select **Expand** and tap $${termL(t, undefined, true)}$.`;
  }
  if (inL && inR) {
    const t = eq.R.top.find((x) => termHas(x, T));
    if (t) {
      return `$${T}$ is on both sides. Move $${tL(t)}$ to the **top** of the left side to group $${T}$ terms.`;
    }
  }
  const s: SideKey = inL ? 'L' : 'R';
  const S = eq[s];
  const nonT = S.top.filter((x) => !termHas(x, T));
  if (nonT.length) {
    if (eq[otherSide(s)].den.length) {
      return `First clear the denominator on the ${sideWord(otherSide(s))} side by moving $${denL(eq[otherSide(s)].den.slice(0, 1))}$ to the top.`;
    }
    return `Move $${tL(nonT[0])}$ across to the **top** of the ${sideWord(otherSide(s))} side.`;
  }
  const withT = S.top.filter((x) => termHas(x, T));
  if (withT.length > 1) {
    return `Extract $${T}$ as a common factor: select **Factor** and tap a card on the ${sideWord(s)} side.`;
  }
  const t = withT[0];
  if (!t) return 'Check your answer.';
  const mult = chips(t).filter((c) => !factorHas(c, T));
  if (!mult.length) return 'Click **Check Answer**.';
  if (!t.cut) {
    return `Use **Cut** (or double-tap) on $${termL(t, undefined, true)}$ to separate the multiplier from $${T}$.`;
  }
  return `Move multiplier $${factorL(mult[0])}$ to the **bottom ($\\div$)** of the ${sideWord(otherSide(s))} side.`;
}
