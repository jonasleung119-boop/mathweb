import React, { useState } from 'react';
import { RotateCw, Sparkles } from 'lucide-react';
import { InteractiveLabShell, MathFormula } from '../../components';

type IdentityMode = 'sum' | 'diff' | 'dos';

const MODE_LABELS: { id: IdentityMode; label: string }[] = [
  { id: 'sum', label: '(a + b)²' },
  { id: 'diff', label: '(a − b)²' },
  { id: 'dos', label: 'a² − b²' },
];

export const GeometricIdentityLab: React.FC = () => {
  const [mode, setMode] = useState<IdentityMode>('sum');
  const [a, setA] = useState<number>(6);
  const [bRaw, setBRaw] = useState<number>(2);
  const [rearranged, setRearranged] = useState<boolean>(false);
  const [showDiffStrips, setShowDiffStrips] = useState<boolean>(false);
  const [focusedPart, setFocusedPart] = useState<string | null>(null);

  // Ensure b < a whenever visualizing (a - b)^2 or a^2 - b^2
  const maxB = mode === 'sum' ? 5 : Math.max(1, a - 1);
  const b = Math.min(bRaw, maxB);

  const handleModeChange = (nextMode: IdentityMode) => {
    setMode(nextMode);
    setFocusedPart(null);
    if (nextMode !== 'dos') setRearranged(false);
    if (nextMode !== 'diff') setShowDiffStrips(false);
    if (nextMode !== 'sum' && bRaw >= a) {
      setBRaw(Math.max(1, a - 1));
    }
  };

  const handleAChange = (nextA: number) => {
    setA(nextA);
    if (mode !== 'sum' && bRaw >= nextA) {
      setBRaw(Math.max(1, nextA - 1));
    }
  };

  // Precomputed numeric checks
  const a2 = a * a;
  const b2 = b * b;
  const ab = a * b;
  const sumVal = a + b;
  const diffVal = a - b;

  // Dynamic SVG geometry
  const renderSvg = () => {
    if (mode === 'sum') {
      const size = 232;
      const unit = size / (a + b);
      const aPx = a * unit;
      const bPx = b * unit;
      const ox = 104;
      const oy = 70;
      const dim = (part: string) =>
        focusedPart && focusedPart !== part ? 0.28 : 1;

      return (
        <svg
          viewBox="0 0 420 350"
          width="100%"
          role="img"
          aria-label={`Geometric area proof of (${a} + ${b}) squared`}
          style={{ maxWidth: 440, margin: '0 auto' }}
        >
          {/* Overall top dimension bracket */}
          <line
            x1={ox}
            y1={oy - 36}
            x2={ox + size}
            y2={oy - 36}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth={1.2}
          />
          <line x1={ox} y1={oy - 41} x2={ox} y2={oy - 31} stroke="rgba(255,255,255,0.28)" strokeWidth={1.2} />
          <line x1={ox + size} y1={oy - 41} x2={ox + size} y2={oy - 31} stroke="rgba(255,255,255,0.28)" strokeWidth={1.2} />
          <text
            x={ox + size / 2}
            y={oy - 44}
            textAnchor="middle"
            fill="#f5f5f7"
            fontSize={12.5}
            fontWeight={600}
          >
            a + b = {sumVal}
          </text>

          {/* Top segment labels: a and b */}
          <text x={ox + aPx / 2} y={oy - 12} textAnchor="middle" fill="#a9a7ff" fontSize={12} fontWeight={600}>
            a = {a}
          </text>
          <text x={ox + aPx + bPx / 2} y={oy - 12} textAnchor="middle" fill="#ffd166" fontSize={12} fontWeight={600}>
            b = {b}
          </text>

          {/* Left segment labels */}
          <text x={ox - 14} y={oy + aPx / 2 + 4} textAnchor="end" fill="#a9a7ff" fontSize={12} fontWeight={600}>
            a = {a}
          </text>
          <text x={ox - 14} y={oy + aPx + bPx / 2 + 4} textAnchor="end" fill="#ffd166" fontSize={12} fontWeight={600}>
            b = {b}
          </text>

          {/* Tile 1: a^2 */}
          <g
            opacity={dim('a2')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('a2')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox}
              y={oy}
              width={aPx}
              height={aPx}
              rx={8}
              fill="rgba(108, 106, 242, 0.34)"
              stroke="#8b89ff"
              strokeWidth={1.8}
            />
            <text
              x={ox + aPx / 2}
              y={oy + aPx / 2 - 4}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={aPx > 80 ? 17 : 13}
              fontWeight={700}
            >
              a²
            </text>
            <text
              x={ox + aPx / 2}
              y={oy + aPx / 2 + 15}
              textAnchor="middle"
              fill="#d5d4ff"
              fontSize={12}
              fontWeight={600}
            >
              {a2}
            </text>
          </g>

          {/* Tile 2: ab (top-right) */}
          <g
            opacity={dim('ab')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('ab')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox + aPx + 2}
              y={oy}
              width={Math.max(4, bPx - 2)}
              height={aPx}
              rx={8}
              fill="rgba(50, 173, 230, 0.30)"
              stroke="#5ac8fa"
              strokeWidth={1.8}
            />
            {bPx >= 34 && (
              <>
                <text
                  x={ox + aPx + bPx / 2 + 1}
                  y={oy + aPx / 2 - 4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={bPx >= 52 ? 14 : 11.5}
                  fontWeight={700}
                >
                  ab
                </text>
                <text
                  x={ox + aPx + bPx / 2 + 1}
                  y={oy + aPx / 2 + 13}
                  textAnchor="middle"
                  fill="#bcebff"
                  fontSize={11}
                  fontWeight={600}
                >
                  {ab}
                </text>
              </>
            )}
          </g>

          {/* Tile 3: ab (bottom-left) */}
          <g
            opacity={dim('ab')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('ab')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox}
              y={oy + aPx + 2}
              width={aPx}
              height={Math.max(4, bPx - 2)}
              rx={8}
              fill="rgba(48, 209, 88, 0.26)"
              stroke="#30d158"
              strokeWidth={1.8}
            />
            {bPx >= 30 && (
              <text
                x={ox + aPx / 2}
                y={oy + aPx + bPx / 2 + 5}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={bPx >= 44 ? 14 : 11.5}
                fontWeight={700}
              >
                ab = {ab}
              </text>
            )}
          </g>

          {/* Tile 4: b^2 */}
          <g
            opacity={dim('b2')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('b2')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox + aPx + 2}
              y={oy + aPx + 2}
              width={Math.max(4, bPx - 2)}
              height={Math.max(4, bPx - 2)}
              rx={8}
              fill="rgba(255, 159, 10, 0.32)"
              stroke="#ff9f0a"
              strokeWidth={1.8}
            />
            {bPx >= 32 && (
              <text
                x={ox + aPx + bPx / 2 + 1}
                y={oy + aPx + bPx / 2 + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={bPx >= 50 ? 13 : 10.5}
                fontWeight={700}
              >
                {bPx >= 54 ? `b²=${b2}` : b2}
              </text>
            )}
          </g>

          {/* Bottom caption */}
          <text
            x={210}
            y={332}
            textAnchor="middle"
            fill="#a1a1a6"
            fontSize={12}
          >
            Total area = {a2} + {ab} + {ab} + {b2} = {sumVal * sumVal}
          </text>
        </svg>
      );
    }

    if (mode === 'diff') {
      const size = 232;
      const unit = size / a;
      const remPx = diffVal * unit;
      const bPx = b * unit;
      const ox = 104;
      const oy = 70;
      const dim = (part: string) =>
        focusedPart && focusedPart !== part ? 0.28 : 1;

      return (
        <svg
          viewBox="0 0 420 350"
          width="100%"
          role="img"
          aria-label={`Geometric area proof of (${a} - ${b}) squared`}
          style={{ maxWidth: 440, margin: '0 auto' }}
        >
          {/* Overall top dimension a */}
          <line x1={ox} y1={oy - 36} x2={ox + size} y2={oy - 36} stroke="rgba(255,255,255,0.28)" strokeWidth={1.2} />
          <line x1={ox} y1={oy - 41} x2={ox} y2={oy - 31} stroke="rgba(255,255,255,0.28)" strokeWidth={1.2} />
          <line x1={ox + size} y1={oy - 41} x2={ox + size} y2={oy - 31} stroke="rgba(255,255,255,0.28)" strokeWidth={1.2} />
          <text x={ox + size / 2} y={oy - 44} textAnchor="middle" fill="#f5f5f7" fontSize={12.5} fontWeight={600}>
            Full square side a = {a} (Area a² = {a2})
          </text>

          {/* Sub-segment labels */}
          <text x={ox + remPx / 2} y={oy - 12} textAnchor="middle" fill="#a9a7ff" fontSize={12} fontWeight={600}>
            a−b = {diffVal}
          </text>
          <text x={ox + remPx + bPx / 2} y={oy - 12} textAnchor="middle" fill="#ff8a80" fontSize={12} fontWeight={600}>
            b = {b}
          </text>
          <text x={ox - 12} y={oy + remPx / 2 + 4} textAnchor="end" fill="#a9a7ff" fontSize={12} fontWeight={600}>
            a−b = {diffVal}
          </text>
          <text x={ox - 12} y={oy + remPx + bPx / 2 + 4} textAnchor="end" fill="#ff8a80" fontSize={12} fontWeight={600}>
            b = {b}
          </text>

          {/* Target square: (a - b)^2 */}
          <g
            opacity={dim('target')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('target')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox}
              y={oy}
              width={remPx}
              height={remPx}
              rx={8}
              fill="rgba(108, 106, 242, 0.42)"
              stroke="#8b89ff"
              strokeWidth={2}
            />
            {remPx >= 40 && (
              <>
                <text
                  x={ox + remPx / 2}
                  y={oy + remPx / 2 - 4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={remPx >= 84 ? 15.5 : 11.5}
                  fontWeight={700}
                >
                  (a − b)²
                </text>
                <text
                  x={ox + remPx / 2}
                  y={oy + remPx / 2 + 14}
                  textAnchor="middle"
                  fill="#d5d4ff"
                  fontSize={12}
                  fontWeight={600}
                >
                  {diffVal * diffVal}
                </text>
              </>
            )}
          </g>

          {/* Right subtracted strip (top-right part) */}
          <g
            opacity={dim('strips')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('strips')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox + remPx + 2}
              y={oy}
              width={Math.max(4, bPx - 2)}
              height={showDiffStrips ? size : remPx}
              rx={7}
              fill="rgba(255, 69, 58, 0.20)"
              stroke="#ff6961"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
            {bPx >= 36 && remPx >= 34 && (
              <text
                x={ox + remPx + bPx / 2 + 1}
                y={oy + remPx / 2 + 4}
                textAnchor="middle"
                fill="#ffb3ad"
                fontSize={11}
                fontWeight={600}
              >
                {showDiffStrips ? `−ab` : `−${diffVal * b}`}
              </text>
            )}
          </g>

          {/* Bottom subtracted strip */}
          <g
            opacity={dim('strips')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('strips')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox}
              y={oy + remPx + 2}
              width={showDiffStrips ? size : remPx}
              height={Math.max(4, bPx - 2)}
              rx={7}
              fill="rgba(50, 173, 230, 0.20)"
              stroke="#5ac8fa"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
            {bPx >= 28 && remPx >= 42 && (
              <text
                x={ox + remPx / 2}
                y={oy + remPx + bPx / 2 + 4}
                textAnchor="middle"
                fill="#bcebff"
                fontSize={11}
                fontWeight={600}
              >
                {showDiffStrips ? `−ab = −${ab}` : `−b(a−b) = −${diffVal * b}`}
              </text>
            )}
          </g>

          {/* Bottom-right overlap b^2 */}
          <g
            opacity={dim('b2')}
            style={{ transition: 'opacity 220ms ease', cursor: 'pointer' }}
            onMouseEnter={() => setFocusedPart('b2')}
            onMouseLeave={() => setFocusedPart(null)}
          >
            <rect
              x={ox + remPx + 2}
              y={oy + remPx + 2}
              width={Math.max(4, bPx - 2)}
              height={Math.max(4, bPx - 2)}
              rx={7}
              fill={
                showDiffStrips
                  ? 'rgba(255, 159, 10, 0.45)'
                  : 'rgba(255, 159, 10, 0.28)'
              }
              stroke="#ff9f0a"
              strokeWidth={showDiffStrips ? 2.4 : 1.7}
            />
            {bPx >= 32 && (
              <text
                x={ox + remPx + bPx / 2 + 1}
                y={oy + remPx + bPx / 2 + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={bPx >= 52 ? 12 : 10}
                fontWeight={700}
              >
                {bPx >= 52 ? `+b²=${b2}` : `+${b2}`}
              </text>
            )}
          </g>

          <text x={210} y={332} textAnchor="middle" fill="#a1a1a6" fontSize={12}>
            {showDiffStrips
              ? `Subtracting two full ab strips removes b² TWICE — add +b² (${b2}) back!`
              : `a² − 2ab + b² = ${a2} − 2(${ab}) + ${b2} = ${diffVal * diffVal}`}
          </text>
        </svg>
      );
    }

    // Mode === 'dos' (Difference of Two Squares: a^2 - b^2 -> (a + b)(a - b))
    const unit = Math.min(290 / (a + b), 208 / a);
    const aPx = a * unit;
    const bPx = b * unit;
    const remPx = diffVal * unit;
    const ox = 72;
    const oy = 76;

    // Animated transform for the movable (a - b) x b bottom-left strip
    // Local rect: [0..remPx] x [0..bPx]
    // Original: translate(ox, oy + remPx) rotate(0)
    // Rearranged: translate(ox + aPx, oy + remPx) rotate(-90) -> occupies [ox + aPx .. ox + aPx + bPx] x [oy .. oy + remPx]
    const stripTransform = rearranged
      ? `translate(${ox + aPx + 2}px, ${oy + remPx}px) rotate(-90deg)`
      : `translate(${ox}px, ${oy + remPx + 2}px) rotate(0deg)`;

    const labelCounterRotate = rearranged
      ? `rotate(90deg)`
      : `rotate(0deg)`;

    return (
      <svg
        viewBox="0 0 420 350"
        width="100%"
        role="img"
        aria-label={`Cut and rearrange visual proof of ${a} squared minus ${b} squared`}
        style={{ maxWidth: 440, margin: '0 auto' }}
      >
        {/* Top dimension brackets */}
        {rearranged ? (
          <>
            <line
              x1={ox}
              y1={oy - 36}
              x2={ox + aPx + bPx + 2}
              y2={oy - 36}
              stroke="rgba(48,209,88,0.6)"
              strokeWidth={1.4}
            />
            <line x1={ox} y1={oy - 41} x2={ox} y2={oy - 31} stroke="rgba(48,209,88,0.6)" strokeWidth={1.4} />
            <line x1={ox + aPx + bPx + 2} y1={oy - 41} x2={ox + aPx + bPx + 2} y2={oy - 31} stroke="rgba(48,209,88,0.6)" strokeWidth={1.4} />
            <text
              x={ox + (aPx + bPx) / 2}
              y={oy - 44}
              textAnchor="middle"
              fill="#30d158"
              fontSize={13}
              fontWeight={700}
            >
              Width = a + b = {sumVal}
            </text>
            <text x={ox + aPx / 2} y={oy - 12} textAnchor="middle" fill="#a9a7ff" fontSize={12} fontWeight={600}>
              a = {a}
            </text>
            <text x={ox + aPx + bPx / 2 + 2} y={oy - 12} textAnchor="middle" fill="#6ee7b7" fontSize={12} fontWeight={600}>
              b = {b}
            </text>
          </>
        ) : (
          <>
            <line x1={ox} y1={oy - 32} x2={ox + aPx} y2={oy - 32} stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} />
            <line x1={ox} y1={oy - 37} x2={ox} y2={oy - 27} stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} />
            <line x1={ox + aPx} y1={oy - 37} x2={ox + aPx} y2={oy - 27} stroke="rgba(255,255,255,0.3)" strokeWidth={1.2} />
            <text x={ox + aPx / 2} y={oy - 40} textAnchor="middle" fill="#f5f5f7" fontSize={12.5} fontWeight={600}>
              Original side a = {a}
            </text>
            <text x={ox + aPx / 2} y={oy - 12} textAnchor="middle" fill="#a9a7ff" fontSize={12} fontWeight={600}>
              a = {a}
            </text>
          </>
        )}

        {/* Left edge labels */}
        <text x={ox - 10} y={oy + remPx / 2 + 4} textAnchor="end" fill="#a9a7ff" fontSize={12} fontWeight={600}>
          a−b = {diffVal}
        </text>
        {!rearranged && (
          <text x={ox - 10} y={oy + remPx + bPx / 2 + 6} textAnchor="end" fill="#6ee7b7" fontSize={12} fontWeight={600}>
            b = {b}
          </text>
        )}

        {/* Removed b^2 corner ghost */}
        <g
          opacity={rearranged ? 0.14 : 1}
          style={{ transition: 'opacity 420ms ease' }}
        >
          <rect
            x={ox + remPx + 2}
            y={oy + remPx + 2}
            width={Math.max(4, bPx - 2)}
            height={Math.max(4, bPx - 2)}
            rx={6}
            fill="rgba(255, 69, 58, 0.10)"
            stroke="#ff6961"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          {bPx >= 34 && !rearranged && (
            <text
              x={ox + remPx + bPx / 2 + 1}
              y={oy + remPx + bPx / 2 + 4}
              textAnchor="middle"
              fill="#ff8a80"
              fontSize={11}
              fontWeight={600}
            >
              −b² ({b2})
            </text>
          )}
        </g>

        {/* Fixed Piece A: a x (a - b) */}
        <g>
          <rect
            x={ox}
            y={oy}
            width={aPx}
            height={remPx}
            rx={8}
            fill="rgba(108, 106, 242, 0.38)"
            stroke="#8b89ff"
            strokeWidth={1.8}
          />
          {remPx >= 28 && (
            <text
              x={ox + aPx / 2}
              y={oy + remPx / 2 + 5}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={remPx >= 48 ? 14 : 11.5}
              fontWeight={700}
            >
              a(a − b) = {a * diffVal}
            </text>
          )}
        </g>

        {/* Animated Movable Piece B: (a - b) x b */}
        <g
          style={{
            transform: stripTransform,
            transformOrigin: '0px 0px',
            transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect
            x={0}
            y={0}
            width={remPx}
            height={Math.max(4, bPx - 2)}
            rx={8}
            fill="rgba(48, 209, 88, 0.34)"
            stroke="#30d158"
            strokeWidth={1.8}
          />
          {bPx >= 26 && remPx >= 36 && (
            <g
              style={{
                transform: labelCounterRotate,
                transformOrigin: `${remPx / 2}px ${(bPx - 2) / 2}px`,
                transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <text
                x={remPx / 2}
                y={(bPx - 2) / 2 + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={11.5}
                fontWeight={700}
              >
                {b * diffVal}
              </text>
            </g>
          )}
        </g>

        {/* Bottom explanation caption */}
        <text x={210} y={328} textAnchor="middle" fill="#a1a1a6" fontSize={12}>
          {rearranged
            ? `Rectangle area = (a + b)(a − b) = ${sumVal} × ${diffVal} = ${a2 - b2}`
            : `L-shape area = a² − b² = ${a2} − ${b2} = ${a2 - b2}`}
        </text>
      </svg>
    );
  };

  // Live symbolic + numeric KaTeX formulas per mode
  const liveSymbolicLatex =
    mode === 'sum'
      ? `(a + b)^2 \\equiv a^2 + 2ab + b^2`
      : mode === 'diff'
        ? `(a - b)^2 \\equiv a^2 - 2ab + b^2`
        : `a^2 - b^2 \\equiv (a + b)(a - b)`;

  const liveNumericLatex =
    mode === 'sum'
      ? `(${a} + ${b})^2 = ${a}^2 + 2(${a})(${b}) + ${b}^2 = ${a2} + ${2 * ab} + ${b2} = ${sumVal * sumVal}`
      : mode === 'diff'
        ? `(${a} - ${b})^2 = ${a}^2 - 2(${a})(${b}) + ${b}^2 = ${a2} - ${2 * ab} + ${b2} = ${diffVal * diffVal}`
        : `${a}^2 - ${b}^2 = (${a} + ${b})(${a} - ${b}) = ${sumVal} \\times ${diffVal} = ${a2 - b2}`;

  const controls = (
    <>
      <div className="apple-control-group">
        <span className="apple-control-label">Choose Identity</span>
        <div
          className="apple-segmented"
          role="tablist"
          aria-label="Choose geometric identity"
          style={{ width: '100%', justifyContent: 'space-between' }}
        >
          {MODE_LABELS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              className={`apple-segmented-btn ${mode === item.id ? 'is-active' : ''}`}
              style={{ flex: 1 }}
              onClick={() => handleModeChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="apple-control-group">
        <label className="apple-control-label" htmlFor="ch3-geo-a">
          <span>Length a</span>
          <span className="apple-control-value">{a} units</span>
        </label>
        <input
          id="ch3-geo-a"
          type="range"
          min={3}
          max={8}
          step={1}
          value={a}
          onChange={(e) => handleAChange(Number(e.target.value))}
          className="apple-slider"
        />
      </div>

      <div className="apple-control-group">
        <label className="apple-control-label" htmlFor="ch3-geo-b">
          <span>Length b {mode !== 'sum' ? '(b < a)' : ''}</span>
          <span className="apple-control-value">{b} units</span>
        </label>
        <input
          id="ch3-geo-b"
          type="range"
          min={1}
          max={maxB}
          step={1}
          value={b}
          onChange={(e) => setBRaw(Number(e.target.value))}
          className="apple-slider"
        />
      </div>

      {mode === 'dos' && (
        <div className="apple-control-group">
          <span className="apple-control-label">Paper-Cut Transformation</span>
          <button
            type="button"
            className={`apple-pill-btn ${rearranged ? 'apple-pill-btn--secondary' : 'apple-pill-btn--primary'}`}
            onClick={() => setRearranged((r) => !r)}
          >
            <RotateCw size={15} />
            <span>
              {rearranged
                ? 'Reset to L-Shape (a² − b²)'
                : 'Cut & Rearrange into (a + b)(a − b)'}
            </span>
          </button>
        </div>
      )}

      {mode === 'diff' && (
        <div className="apple-control-group">
          <span className="apple-control-label">Why +b² Is Added Back</span>
          <button
            type="button"
            className={`apple-pill-btn ${showDiffStrips ? 'apple-pill-btn--primary' : 'apple-pill-btn--secondary'}`}
            onClick={() => setShowDiffStrips((v) => !v)}
          >
            <Sparkles size={15} />
            <span>
              {showDiffStrips
                ? 'Showing Overlapping −ab Strips'
                : 'Highlight Double-Subtracted b²'}
            </span>
          </button>
        </div>
      )}

      {mode === 'sum' && (
        <div className="apple-control-group">
          <span className="apple-control-label">Spotlight Tile</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { key: 'a2', label: `a² (${a2})` },
              { key: 'ab', label: `Two ab (${2 * ab})` },
              { key: 'b2', label: `b² (${b2})` },
            ].map((chip) => (
              <button
                key={chip.key}
                type="button"
                className={`apple-chip ${focusedPart === chip.key ? 'is-active' : ''}`}
                onClick={() =>
                  setFocusedPart((cur) => (cur === chip.key ? null : chip.key))
                }
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="apple-callout" style={{ fontSize: '0.84rem' }}>
        {mode === 'sum' && (
          <>
            <strong>Never lose the 2ab!</strong> Notice how{' '}
            <span className="tabular-nums">
              {a}² + {b}² = {a2 + b2}
            </span>
            , which falls short of{' '}
            <span className="tabular-nums">
              ({a} + {b})² = {sumVal * sumVal}
            </span>{' '}
            by exactly the two{' '}
            <span className="tabular-nums">
              ab = {ab}
            </span>{' '}
            rectangles (<span className="tabular-nums">+{2 * ab}</span>).
          </>
        )}
        {mode === 'diff' && (
          <>
            <strong>Why is the last term +b²?</strong> Starting from the full{' '}
            <span className="tabular-nums">a² = {a2}</span> square and removing two full{' '}
            <span className="tabular-nums">ab = {ab}</span> strips subtracts the corner{' '}
            <span className="tabular-nums">b² = {b2}</span> twice — so we add{' '}
            <span className="tabular-nums">+{b2}</span> back!
          </>
        )}
        {mode === 'dos' && (
          <>
            <strong>Same paper, new rectangle!</strong> Cutting the{' '}
            <span className="tabular-nums">b × b</span> square from an{' '}
            <span className="tabular-nums">a × a</span> square leaves area{' '}
            <span className="tabular-nums">{a2 - b2}</span>. Rotating the green strip transforms it
            into a single{' '}
            <span className="tabular-nums">
              {sumVal} × {diffVal}
            </span>{' '}
            rectangle.
          </>
        )}
      </div>
    </>
  );

  const readout = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <MathFormula math={liveSymbolicLatex} />
        <div style={{ color: '#c7c6ff', fontSize: '0.96rem', overflowX: 'auto', maxWidth: '100%' }}>
          <MathFormula math={liveNumericLatex} />
        </div>
      </div>

      <div className="apple-readout-grid">
        <div className="apple-readout-item">
          <div className="apple-readout-label">L.H.S. Value</div>
          <div className="apple-readout-val" style={{ color: '#8b89ff' }}>
            {mode === 'sum'
              ? `${sumVal}² = ${sumVal * sumVal}`
              : mode === 'diff'
                ? `${diffVal}² = ${diffVal * diffVal}`
                : `${a}² − ${b}² = ${a2 - b2}`}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">R.H.S. Area Sum</div>
          <div className="apple-readout-val" style={{ color: '#30d158' }}>
            {mode === 'sum'
              ? `${a2} + ${2 * ab} + ${b2} = ${sumVal * sumVal}`
              : mode === 'diff'
                ? `${a2} − ${2 * ab} + ${b2} = ${diffVal * diffVal}`
                : `${sumVal} × ${diffVal} = ${a2 - b2}`}
          </div>
        </div>
        <div className="apple-readout-item">
          <div className="apple-readout-label">
            {mode === 'dos' ? 'Exact Area Match' : 'Middle Term (2ab)'}
          </div>
          <div className="apple-readout-val">
            {mode === 'sum'
              ? `+${2 * ab}`
              : mode === 'diff'
                ? `−${2 * ab}`
                : 'L.H.S. ≡ R.H.S.'}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <InteractiveLabShell
      eyebrow="Interactive Lab 1 · Visual Area Proof"
      title="Geometric Proof of the Three Identities"
      subtitle="Slide a and b to resize every tile in real time, hover pieces to trace each algebraic term, and rearrange a² − b² into (a + b)(a − b)."
      theme="dark"
      layout="split"
      controls={controls}
      visual={renderSvg()}
      readout={readout}
    />
  );
};
