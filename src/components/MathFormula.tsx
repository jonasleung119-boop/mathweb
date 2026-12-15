import React, { useMemo } from 'react';
import katex from 'katex';

export interface MathFormulaProps {
  math: string;
  display?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  math,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch {
      return math;
    }
  }, [math, display]);

  if (display) {
    return (
      <div
        className={`math-display ${className}`.trim()}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`math-inline ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

type Token =
  | { type: 'text'; value: string }
  | { type: 'inline-math'; value: string }
  | { type: 'display-math'; value: string };

/**
 * Tokenizes prose mixed with $$...$$ (display math) and $...$ (inline math)
 * while safely preserving currency signs like $12, $/kg, or $10-$20, plus \$ escapes.
 */
function tokenizeRichMath(input: string): Token[] {
  const tokens: Token[] = [];
  let buf = '';
  let i = 0;
  const len = input.length;

  const flushText = () => {
    if (buf.length > 0) {
      tokens.push({ type: 'text', value: buf });
      buf = '';
    }
  };

  while (i < len) {
    // Escaped dollar sign \$ -> literal $
    if (input[i] === '\\' && i + 1 < len && input[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }

    // Display math $$...$$
    if (input[i] === '$' && i + 1 < len && input[i + 1] === '$') {
      const closeIdx = input.indexOf('$$', i + 2);
      if (closeIdx !== -1 && closeIdx > i + 2) {
        flushText();
        tokens.push({
          type: 'display-math',
          value: input.slice(i + 2, closeIdx).trim(),
        });
        i = closeIdx + 2;
        continue;
      }
    }

    // Inline math $...$ (Pandoc/KaTeX currency-safe rules)
    if (input[i] === '$') {
      const nextChar = i + 1 < len ? input[i + 1] : '';
      const validOpen =
        nextChar !== '' &&
        !/\s/.test(nextChar) &&
        nextChar !== '$' &&
        nextChar !== '/';

      if (validOpen) {
        // Find next unescaped $
        let j = i + 1;
        let foundClose = -1;
        while (j < len) {
          if (input[j] === '\\' && j + 1 < len) {
            j += 2;
            continue;
          }
          if (input[j] === '\n') {
            break;
          }
          if (input[j] === '$') {
            const prevChar = input[j - 1];
            const afterChar = j + 1 < len ? input[j + 1] : '';
            const validClose =
              !/\s/.test(prevChar) &&
              !/[0-9]/.test(afterChar) &&
              afterChar !== '$';
            if (validClose) {
              foundClose = j;
            }
            break;
          }
          j++;
        }

        if (foundClose !== -1 && foundClose > i + 1) {
          flushText();
          tokens.push({
            type: 'inline-math',
            value: input.slice(i + 1, foundClose),
          });
          i = foundClose + 1;
          continue;
        }
      }
    }

    buf += input[i];
    i++;
  }

  flushText();
  return tokens;
}

type FlatAtom =
  | { type: 'text'; value: string }
  | { type: 'bold-marker' }
  | { type: 'br' }
  | { type: 'inline-math'; value: string }
  | { type: 'display-math'; value: string };

function flattenTokensToAtoms(tokens: Token[]): FlatAtom[] {
  const atoms: FlatAtom[] = [];
  for (const tok of tokens) {
    if (tok.type === 'inline-math' || tok.type === 'display-math') {
      atoms.push(tok);
      continue;
    }
    const lines = tok.value.split('\n');
    lines.forEach((line, lineIdx) => {
      if (lineIdx > 0) {
        atoms.push({ type: 'br' });
      }
      const parts = line.split(/(\*\*)/g);
      for (const part of parts) {
        if (part === '**') {
          atoms.push({ type: 'bold-marker' });
        } else if (part.length > 0) {
          atoms.push({ type: 'text', value: part });
        }
      }
    });
  }
  return atoms;
}

function renderAtomList(atoms: FlatAtom[], keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let i = 0;

  while (i < atoms.length) {
    const atom = atoms[i];

    if (atom.type === 'br') {
      out.push(<br key={`${keyPrefix}-br-${i}`} />);
      i++;
      continue;
    }

    if (atom.type === 'display-math') {
      out.push(<MathFormula key={`${keyPrefix}-dm-${i}`} math={atom.value} display />);
      i++;
      continue;
    }

    if (atom.type === 'inline-math') {
      out.push(<MathFormula key={`${keyPrefix}-im-${i}`} math={atom.value} />);
      i++;
      continue;
    }

    if (atom.type === 'text') {
      out.push(
        <React.Fragment key={`${keyPrefix}-t-${i}`}>{atom.value}</React.Fragment>
      );
      i++;
      continue;
    }

    // bold-marker: look ahead for a matching closing marker before br or display-math
    let closeIdx = -1;
    for (let j = i + 1; j < atoms.length; j++) {
      const candidate = atoms[j];
      if (candidate.type === 'br' || candidate.type === 'display-math') {
        break;
      }
      if (candidate.type === 'bold-marker') {
        closeIdx = j;
        break;
      }
    }

    if (closeIdx > i + 1) {
      const inner = atoms.slice(i + 1, closeIdx);
      out.push(
        <strong key={`${keyPrefix}-b-${i}`}>
          {inner.map((child, cIdx) =>
            child.type === 'inline-math' ? (
              <MathFormula key={`${keyPrefix}-b-${i}-m-${cIdx}`} math={child.value} />
            ) : child.type === 'text' ? (
              <React.Fragment key={`${keyPrefix}-b-${i}-t-${cIdx}`}>
                {child.value}
              </React.Fragment>
            ) : null
          )}
        </strong>
      );
      i = closeIdx + 1;
      continue;
    }

    out.push(<React.Fragment key={`${keyPrefix}-star-${i}`}>**</React.Fragment>);
    i++;
  }

  return out;
}

export interface RichMathTextProps {
  text: string;
  className?: string;
  as?: 'span' | 'div' | 'p';
}

export const RichMathText: React.FC<RichMathTextProps> = ({
  text,
  className = '',
  as: Tag = 'span',
}) => {
  const atoms = useMemo(() => flattenTokensToAtoms(tokenizeRichMath(text)), [text]);

  return (
    <Tag className={className || undefined}>
      {renderAtomList(atoms, 'rm')}
    </Tag>
  );
};

/**
 * Helper for props like FormulaCard.example or WorkedExampleCard.finalAnswer
 * that accept either pure LaTeX OR prose with $...$ delimiters.
 */
export function isLikelyPureLatex(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes('$')) return false;
  if (/\\(?:d?t?frac|sqrt|times|div|equiv|text|begin|left|right|pm|cdot|le|ge|ne|approx|therefore|because|cancel|operatorname|implies|iff|xrightarrow|quad|qquad)/.test(trimmed)) {
    return true;
  }
  // If it has multiple multi-letter English words separated by spaces, treat as prose
  if (/\b[A-Za-z]{3,}\s+[A-Za-z]{3,}\b/.test(trimmed)) {
    return false;
  }
  return /[\\^_{}=<>:]/.test(trimmed);
}
