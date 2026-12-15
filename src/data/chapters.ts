export type ChapterId = 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch7' | 'ch8';

export interface ChapterMeta {
  id: ChapterId;
  number: number;
  slug: string;
  book: '2A' | '2B';
  shortTitle: string;
  title: string;
  subtitle: string;
  accent: string;
  accentSoft: string;
  accentDark: string;
  heroFormula: string;
  subtopics: string[];
  estimatedMinutes: number;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch2',
    number: 2,
    slug: '/ch2',
    book: '2A',
    shortTitle: 'Indices & Polynomials',
    title: 'Laws of Indices & Polynomials',
    subtitle:
      'Master positive integral index laws, polynomial structure, algebraic operations, and factorization by grouping.',
    accent: '#0071e3',
    accentSoft: 'rgba(0, 113, 227, 0.10)',
    accentDark: '#2997ff',
    heroFormula: 'a^m \\times a^n = a^{m+n}',
    subtopics: [
      'Laws of Positive Indices',
      'Polynomial Anatomy',
      'Polynomial Operations',
      'Factorization & Grouping',
    ],
    estimatedMinutes: 25,
  },
  {
    id: 'ch3',
    number: 3,
    slug: '/ch3',
    book: '2A',
    shortTitle: 'Identities',
    title: 'Identities',
    subtitle:
      'Distinguish identities from equations, find unknown constants, and unlock geometric proofs of special expansions.',
    accent: '#5856d6',
    accentSoft: 'rgba(88, 86, 214, 0.10)',
    accentDark: '#8b89ff',
    heroFormula: '(a + b)^2 \\equiv a^2 + 2ab + b^2',
    subtopics: [
      'Meaning & Tests',
      'Unknown Constants',
      'Difference of Two Squares',
      'Perfect Square Identities',
    ],
    estimatedMinutes: 22,
  },
  {
    id: 'ch4',
    number: 4,
    slug: '/ch4',
    book: '2A',
    shortTitle: 'Algebraic Fractions',
    title: 'Algebraic Fractions & Formulae',
    subtitle:
      'Factorize before cancelling, combine fractions via L.C.M., substitute values, and rearrange the subject of a formula.',
    accent: '#008299',
    accentSoft: 'rgba(0, 130, 153, 0.10)',
    accentDark: '#22c4de',
    heroFormula: '\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}',
    subtopics: [
      'Simplifying Fractions',
      'Fraction Operations',
      'Formulae & Substitution',
      'Change of Subject',
    ],
    estimatedMinutes: 25,
  },
  {
    id: 'ch5',
    number: 5,
    slug: '/ch5',
    book: '2A',
    shortTitle: 'Linear Equations',
    title: 'Linear Equations in Two Unknowns',
    subtitle:
      'Graph straight lines on the Cartesian plane and solve simultaneous equations by graphing, substitution, and elimination.',
    accent: '#c94a00',
    accentSoft: 'rgba(201, 74, 0, 0.10)',
    accentDark: '#ff7a2f',
    heroFormula: '\\begin{cases} a_1 x + b_1 y = c_1 \\\\ a_2 x + b_2 y = c_2 \\end{cases}',
    subtopics: [
      'Linear Graphs',
      'Graphical Method',
      'Substitution & Elimination',
      'Special Cases',
    ],
    estimatedMinutes: 28,
  },
  {
    id: 'ch7',
    number: 7,
    slug: '/ch7',
    book: '2B',
    shortTitle: 'Statistical Diagrams',
    title: 'Statistical Diagrams',
    subtitle:
      'Organize continuous data into class boundaries, read quartiles from cumulative curves, and spot misleading charts.',
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.10)',
    accentDark: '#a78bfa',
    heroFormula: '\\text{IQR} = Q_3 - Q_1',
    subtopics: [
      'Class Boundaries & Marks',
      'Histograms & Polygons',
      'Cumulative Curves & Percentiles',
      'Misleading Diagrams',
    ],
    estimatedMinutes: 26,
  },
  {
    id: 'ch8',
    number: 8,
    slug: '/ch8',
    book: '2B',
    shortTitle: 'Rates & Proportions',
    title: 'Rates, Ratios & Proportions',
    subtitle:
      'Compare unit rates, bridge three-term ratios, convert map scales, and distinguish direct from inverse proportion.',
    accent: '#1e824c',
    accentSoft: 'rgba(30, 130, 76, 0.10)',
    accentDark: '#34d378',
    heroFormula: 'y = kx \\quad \\text{vs.} \\quad xy = k',
    subtopics: [
      'Rates & Conversions',
      '3-Term Ratios',
      'Scale Drawings',
      'Direct & Inverse Proportion',
    ],
    estimatedMinutes: 24,
  },
];

export const CHAPTER_MAP: Record<ChapterId, ChapterMeta> = CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = ch;
    return acc;
  },
  {} as Record<ChapterId, ChapterMeta>
);

export function getChapter(id: ChapterId): ChapterMeta {
  return CHAPTER_MAP[id];
}

export function getAdjacentChapters(id: ChapterId): {
  prev: ChapterMeta | null;
  next: ChapterMeta | null;
} {
  const idx = CHAPTERS.findIndex((c) => c.id === id);
  return {
    prev: idx > 0 ? CHAPTERS[idx - 1] : null,
    next: idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null,
  };
}
