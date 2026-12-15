import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Brackets,
  CheckCircle2,
  Combine,
  HelpCircle,
  Lightbulb,
  Redo2,
  RotateCcw,
  Scissors,
  Sparkles,
  Star,
  Trophy,
  Undo2,
  X,
} from 'lucide-react';
import { MathFormula, RichMathText, SuccessBurst } from '../../components';
import { APPLE_EASE, APPLE_SPRING_SNAPPY } from '../../components/MotionPrimitives';
import {
  BayLevel,
  DragItemRef,
  EquationState,
  LatexHighlight,
  MoveResult,
  SIMULATOR_MISSIONS,
  SideKey,
  TermNode,
  adviseNextStep,
  checkSubject,
  chips,
  combineTerms,
  cutTerm,
  eqL,
  expandTerm,
  factorL,
  factorizeSide,
  flipSign,
  moveCard,
  parseEquation,
  pendingTerm,
  swapSides,
  termL,
} from './ChangeOfSubjectEngine';

type ToolKind = 'cut' | 'expand' | 'factor' | null;

interface Snapshot {
  eq: EquationState;
  working: string[];
}

const STARS_STORAGE_KEY = 's2math_ch4_cos_stars_v1';

function loadBestStars(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STARS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function saveBestStars(data: Record<string, number>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STARS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

function sameRef(a: DragItemRef | null, b: DragItemRef | null): boolean {
  if (!a || !b || a.type !== b.type || a.side !== b.side) return false;
  if (a.type === 'term' && b.type === 'term') return a.id === b.id;
  if (a.type === 'chip' && b.type === 'chip') return a.id === b.id && a.chip === b.chip;
  if (a.type === 'den' && b.type === 'den') return a.index === b.index;
  return false;
}

export const ChangeOfSubjectSimulator: React.FC = () => {
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = SIMULATOR_MISSIONS[missionIdx];

  const hlColor: LatexHighlight = useMemo(
    () => ({ target: mission.target, hl: 'color', color: '#30d158' }),
    [mission.target]
  );
  const hlCard: LatexHighlight = useMemo(
    () => ({ target: mission.target, hl: 'underline' }),
    [mission.target]
  );

  const [eq, setEq] = useState<EquationState>(() => parseEquation(SIMULATOR_MISSIONS[0].eq));
  const [working, setWorking] = useState<string[]>(() => [
    eqL(parseEquation(SIMULATOR_MISSIONS[0].eq), {
      target: SIMULATOR_MISSIONS[0].target,
      hl: 'color',
      color: '#30d158',
    }),
  ]);
  const [undoStack, setUndoStack] = useState<Snapshot[]>([]);
  const [redoStack, setRedoStack] = useState<Snapshot[]>([]);
  const [activeTool, setActiveTool] = useState<ToolKind>(null);
  const [selected, setSelected] = useState<DragItemRef | null>(null);
  const [dragRef, setDragRef] = useState<DragItemRef | null>(null);
  const [hoverZone, setHoverZone] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{ msg: string; tone: 'info' | 'good' | 'bad' }>({
    msg: `Mission 1.1: Isolate $${SIMULATOR_MISSIONS[0].target}$ on the left side, then press Check Answer.`,
    tone: 'info',
  });
  const [boardShake, setBoardShake] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintChoice, setHintChoice] = useState<'A' | 'B' | null>(null);
  const [howToOpen, setHowToOpen] = useState(false);
  const [winStars, setWinStars] = useState<[boolean, boolean, boolean] | null>(null);
  const [bestStars, setBestStars] = useState<Record<string, number>>(loadBestStars);

  const lastTapRef = useRef<{ key: string; t: number }>({ key: '', t: 0 });
  const workingEndRef = useRef<HTMLOListElement | null>(null);

  const stepsCount = Math.max(0, working.length - 1);
  const totalStarsEarned = useMemo(
    () => Object.values(bestStars).reduce((sum, n) => sum + n, 0),
    [bestStars]
  );

  useEffect(() => {
    if (workingEndRef.current) {
      workingEndRef.current.scrollTop = workingEndRef.current.scrollHeight;
    }
  }, [working.length]);

  const loadMission = useCallback((idx: number) => {
    const q = SIMULATOR_MISSIONS[idx];
    const parsed = parseEquation(q.eq);
    setMissionIdx(idx);
    setEq(parsed);
    setWorking([eqL(parsed, { target: q.target, hl: 'color', color: '#30d158' })]);
    setUndoStack([]);
    setRedoStack([]);
    setActiveTool(null);
    setSelected(null);
    setDragRef(null);
    setHoverZone(null);
    setHintUsed(false);
    setHintOpen(false);
    setHintChoice(null);
    setWinStars(null);
    setFeedback({
      msg: q.boss
        ? `Challenge Boss: Make $${q.target}$ the subject of both fractions. Par is ${q.par} steps.`
        : `Mission ${q.id} (${q.tierLabel}): Make $${q.target}$ the subject.`,
      tone: 'info',
    });
  }, []);

  const commitMove = useCallback(
    (res: MoveResult): boolean => {
      if (!res.ok || !res.state) {
        setFeedback({ msg: res.msg, tone: 'bad' });
        setBoardShake((n) => n + 1);
        return false;
      }
      if (res.noop) return true;

      setUndoStack((prev) => [...prev, { eq, working }]);
      setRedoStack([]);
      setEq(res.state);

      const nextLine = eqL(res.state, hlColor);
      if (!pendingTerm(res.state) && nextLine !== working[working.length - 1]) {
        setWorking((prev) => [...prev, nextLine]);
      }
      setFeedback({ msg: res.msg, tone: 'good' });
      return true;
    },
    [eq, working, hlColor]
  );

  const applyToolOnRef = useCallback(
    (tool: Exclude<ToolKind, null>, ref: DragItemRef) => {
      setSelected(null);
      if (ref.type === 'den') {
        commitMove({
          ok: false,
          msg: 'Tools work on TOP numerator cards. Bottom cards are already single denominators.',
        });
        return;
      }
      const res =
        tool === 'cut'
          ? cutTerm(eq, ref.side, ref.id)
          : tool === 'expand'
          ? expandTerm(eq, ref.side, ref.id)
          : factorizeSide(eq, ref.side, mission.target);
      if (commitMove(res)) {
        setActiveTool(null);
      }
    },
    [eq, mission.target, commitMove]
  );

  const handleCardTap = useCallback(
    (ref: DragItemRef) => {
      const key = JSON.stringify(ref);
      const now = performance.now();
      const isDoubleTap = key === lastTapRef.current.key && now - lastTapRef.current.t < 380;
      lastTapRef.current = { key, t: now };

      if (activeTool) {
        applyToolOnRef(activeTool, ref);
        return;
      }

      // Tap glowing pending card to flip sign
      if (ref.type === 'term') {
        const term = eq[ref.side].top.find((x) => x.id === ref.id);
        if (term?.pendingFrom) {
          lastTapRef.current.key = '';
          setSelected(null);
          commitMove(flipSign(eq, ref.side, ref.id));
          return;
        }
      }

      // Double-tap cuts or rejoins multipliers
      if (isDoubleTap) {
        lastTapRef.current.key = '';
        setSelected(null);
        if (ref.type === 'den') {
          commitMove({ ok: false, msg: 'A denominator card is already a single multiplier.' });
        } else {
          commitMove(cutTerm(eq, ref.side, ref.id));
        }
        return;
      }

      // Tap again to deselect
      if (sameRef(selected, ref)) {
        setSelected(null);
        setFeedback({ msg: 'Selection cleared.', tone: 'info' });
        return;
      }

      // Move selected card across to tapped card's side/level
      if (selected && selected.side !== ref.side) {
        const targetLevel: BayLevel = ref.type === 'den' ? 'den' : 'top';
        const sel = selected;
        setSelected(null);
        commitMove(moveCard(eq, sel, ref.side, targetLevel));
        return;
      }

      // Combine two like terms on the same side
      if (selected && selected.type === 'term' && ref.type === 'term' && selected.side === ref.side) {
        const sel = selected;
        setSelected(null);
        commitMove(combineTerms(eq, sel.side, sel.id, ref.id));
        return;
      }

      setSelected(ref);
      setFeedback({
        msg:
          ref.type === 'chip'
            ? 'Multiplier selected — tap or drag into the opposite BOTTOM ÷ bay.'
            : ref.type === 'den'
            ? 'Denominator selected — tap or drag into the opposite TOP bay (÷ becomes ×).'
            : 'Term selected — tap the opposite TOP bay to cross $=$, tap a like term to combine, or double-tap to Cut.',
        tone: 'info',
      });
    },
    [activeTool, applyToolOnRef, eq, selected, commitMove]
  );

  const handleZoneTap = useCallback(
    (side: SideKey, level: BayLevel) => {
      if (!selected) return;
      const sel = selected;
      setSelected(null);
      commitMove(moveCard(eq, sel, side, level));
    },
    [selected, eq, commitMove]
  );

  const handleDropOnZone = useCallback(
    (side: SideKey, level: BayLevel) => {
      setHoverZone(null);
      if (!dragRef) return;
      const ref = dragRef;
      setDragRef(null);
      setSelected(null);
      commitMove(moveCard(eq, ref, side, level));
    },
    [dragRef, eq, commitMove]
  );

  const handleDropOnTerm = useCallback(
    (side: SideKey, targetId: string) => {
      setHoverZone(null);
      if (!dragRef) return;
      const ref = dragRef;
      setDragRef(null);
      setSelected(null);
      if (ref.type === 'term' && ref.side === side && ref.id !== targetId) {
        commitMove(combineTerms(eq, side, ref.id, targetId));
      } else {
        commitMove(moveCard(eq, ref, side, 'top'));
      }
    },
    [dragRef, eq, commitMove]
  );

  const handleUndo = () => {
    if (!undoStack.length) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, { eq, working }]);
    setUndoStack((u) => u.slice(0, -1));
    setEq(prev.eq);
    setWorking(prev.working);
    setSelected(null);
    setActiveTool(null);
    setFeedback({ msg: 'Undid last move.', tone: 'info' });
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, { eq, working }]);
    setRedoStack((r) => r.slice(0, -1));
    setEq(next.eq);
    setWorking(next.working);
    setSelected(null);
    setActiveTool(null);
    setFeedback({ msg: 'Redid move.', tone: 'info' });
  };

  const handleSubmit = () => {
    const res = checkSubject(eq, mission);
    if (!res.ok) {
      commitMove(res);
      return;
    }
    const earned: [boolean, boolean, boolean] = [true, stepsCount <= mission.par, !hintUsed];
    const starCount = earned.filter(Boolean).length;
    setWinStars(earned);
    setFeedback({ msg: res.msg, tone: 'good' });
    setBestStars((prev) => {
      const next = { ...prev, [mission.id]: Math.max(prev[mission.id] || 0, starCount) };
      saveBestStars(next);
      return next;
    });
  };

  const guideText = useMemo(() => adviseNextStep(eq, mission.target), [eq, mission.target]);

  const renderTermNode = (t: TermNode, side: SideKey, isLeading: boolean) => {
    if (t.cut) {
      const factorChips = chips(t);
      const frameRef: DragItemRef = { type: 'term', side, id: t.id };
      return (
        <div
          key={t.id}
          className={`cos-cut-frame cos-cut-frame--${side}`}
          draggable
          onDragStart={(e) => {
            e.stopPropagation();
            setDragRef(frameRef);
          }}
          onDragEnd={() => {
            setDragRef(null);
            setHoverZone(null);
          }}
        >
          {t.coef > 0 && !isLeading && <span className="cos-inline-op">+</span>}
          {factorChips.map((ch, idx) => {
            const chipRef: DragItemRef = { type: 'chip', side, id: t.id, chip: idx };
            const isSel = sameRef(selected, chipRef);
            return (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="cos-inline-times">×</span>}
                <motion.button
                  layout
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.stopPropagation();
                    setDragRef(chipRef);
                  }}
                  onDragEnd={() => {
                    setDragRef(null);
                    setHoverZone(null);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardTap(chipRef);
                  }}
                  className={`cos-card cos-card--chip ${isSel ? 'is-selected' : ''}`}
                  title="Multiplier chip: move to opposite BOTTOM ÷ bay"
                >
                  <span className="cos-card-tag">×</span>
                  <MathFormula math={factorL(ch, hlCard)} />
                </motion.button>
              </React.Fragment>
            );
          })}
        </div>
      );
    }

    const ref: DragItemRef = { type: 'term', side, id: t.id };
    const isSel = sameRef(selected, ref);
    const isPending = Boolean(t.pendingFrom);
    const visualSide = t.pendingFrom || side;

    return (
      <motion.button
        key={t.id}
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={
          isPending
            ? { opacity: 1, scale: [1, 1.04, 1], transition: { repeat: Infinity, duration: 1.3 } }
            : { opacity: 1, scale: 1 }
        }
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        transition={APPLE_SPRING_SNAPPY}
        type="button"
        draggable={!isPending}
        onDragStart={(e) => {
          e.stopPropagation();
          setDragRef(ref);
        }}
        onDragEnd={() => {
          setDragRef(null);
          setHoverZone(null);
        }}
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleDropOnTerm(side, t.id);
        }}
        onClick={(e) => {
          e.stopPropagation();
          handleCardTap(ref);
        }}
        className={`cos-card cos-card--${visualSide} ${isPending ? 'is-pending' : ''} ${
          isSel ? 'is-selected' : ''
        }`}
        title={
          isPending
            ? 'Tap to flip sign after crossing ='
            : 'Drag or tap to move across =, or double-tap to Cut'
        }
      >
        {isPending && <span className="cos-flip-pill">Tap to Flip ±</span>}
        <span className="cos-card-tag">±</span>
        <MathFormula math={termL(t, hlCard, isLeading)} />
      </motion.button>
    );
  };

  const renderSideBay = (side: SideKey) => {
    const node = eq[side];
    const topZoneKey = `${side}-top`;
    const denZoneKey = `${side}-den`;

    return (
      <div className={`cos-side cos-side--${side}`}>
        <div className="cos-side-label">
          <span className="cos-side-dot" />
          <span>{side === 'L' ? 'Left Side' : 'Right Side'}</span>
        </div>

        {/* TOP Bay */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`${side === 'L' ? 'Left' : 'Right'} top bay`}
          className={`cos-bay cos-bay--top ${hoverZone === topZoneKey ? 'is-hover' : ''} ${
            selected && selected.side !== side ? 'is-targetable' : ''
          }`}
          onClick={() => handleZoneTap(side, 'top')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleZoneTap(side, 'top');
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (hoverZone !== topZoneKey) setHoverZone(topZoneKey);
          }}
          onDragLeave={() => {
            if (hoverZone === topZoneKey) setHoverZone(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            handleDropOnZone(side, 'top');
          }}
        >
          <span className="cos-bay-tag">TOP (Numerator)</span>
          {node.top.length === 0 ? (
            <div className="cos-card cos-card--zero">
              <MathFormula math="0" />
            </div>
          ) : (
            node.top.map((t, i) => renderTermNode(t, side, i === 0))
          )}
        </div>

        {/* Fraction Line */}
        <div className={`cos-frac-line ${node.den.length > 0 ? 'is-active' : ''}`} />

        {/* BOTTOM ÷ Bay */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`${side === 'L' ? 'Left' : 'Right'} bottom denominator bay`}
          className={`cos-bay cos-bay--den ${hoverZone === denZoneKey ? 'is-hover' : ''} ${
            selected && selected.side !== side && selected.type !== 'den' ? 'is-targetable' : ''
          }`}
          onClick={() => handleZoneTap(side, 'den')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleZoneTap(side, 'den');
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (hoverZone !== denZoneKey) setHoverZone(denZoneKey);
          }}
          onDragLeave={() => {
            if (hoverZone === denZoneKey) setHoverZone(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            handleDropOnZone(side, 'den');
          }}
        >
          <span className="cos-bay-tag">BOTTOM (÷ Denominator)</span>
          {node.den.map((f, idx) => {
            const ref: DragItemRef = { type: 'den', side, index: idx };
            const isSel = sameRef(selected, ref);
            return (
              <motion.button
                key={`${side}-den-${idx}`}
                layout
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.stopPropagation();
                  setDragRef(ref);
                }}
                onDragEnd={() => {
                  setDragRef(null);
                  setHoverZone(null);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardTap(ref);
                }}
                className={`cos-card cos-card--chip ${isSel ? 'is-selected' : ''}`}
                title="Denominator factor: drag or tap to opposite TOP bay (÷ becomes ×)"
              >
                <span className="cos-card-tag">÷</span>
                <MathFormula math={factorL(f, hlCard)} />
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="cos-sim-shell">
      <div className="lab-shell-top-glow" aria-hidden="true" />

      {/* Header & Mission Star Map */}
      <div className="cos-sim-top">
        <div>
          <span className="lab-shell-eyebrow">Interactive Algebra Sandbox · §4.3</span>
          <h3 className="lab-shell-title">Change of Subject Simulator</h3>
          <p className="lab-shell-subtitle">
            Drag or tap cards across <strong style={{ color: '#fff' }}>=</strong>, flip signs, cut
            multipliers into denominators, expand brackets, and factorize out the target subject.
          </p>
        </div>

        <div className="cos-top-right">
          <div className="cos-star-tally tabular-nums" title="Total stars earned across 10 missions">
            <Star size={15} fill="#ffcc00" color="#ffcc00" />
            <span>
              {totalStarsEarned} / {SIMULATOR_MISSIONS.length * 3}
            </span>
          </div>
          <button
            type="button"
            className="cos-icon-pill"
            onClick={() => setHowToOpen((v) => !v)}
          >
            <HelpCircle size={14} />
            <span>{howToOpen ? 'Hide Guide' : 'How to Play'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Quick Visual Rules */}
      <AnimatePresence>
        {howToOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            style={{ overflow: 'hidden' }}
          >
            <div className="cos-rules-grid">
              <div className="cos-rule-card">
                <strong>1. Cross = as a Term</strong>
                <p>Drag or tap a blue/coral term to the opposite TOP bay, then tap it to flip its sign (+ ↔ −).</p>
              </div>
              <div className="cos-rule-card">
                <strong>2. Cut &amp; Divide (× → ÷)</strong>
                <p>Double-tap a term (or use Cut) to split multipliers like $2x = 2 \times x$, then send a whole-side multiplier to the opposite BOTTOM bay.</p>
              </div>
              <div className="cos-rule-card">
                <strong>3. Clear Fractions (÷ → ×)</strong>
                <p>Drag or tap any amber denominator card from BOTTOM to the opposite TOP bay to multiply both sides.</p>
              </div>
              <div className="cos-rule-card">
                <strong>4. Expand, Combine &amp; Factor</strong>
                <p>Use Expand on brackets, drop like terms onto each other to combine, and use Factor when the subject appears in two terms.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mission Selector Strip */}
      <div className="cos-mission-strip" role="tablist" aria-label="Simulator missions">
        {SIMULATOR_MISSIONS.map((m, idx) => {
          const active = idx === missionIdx;
          const got = bestStars[m.id] || 0;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`cos-mission-node ${active ? 'is-active' : ''} ${
                m.boss ? 'is-boss' : ''
              }`}
              onClick={() => loadMission(idx)}
            >
              <span className="cos-mission-id">{m.boss ? 'BOSS' : m.id}</span>
              <span className="cos-mission-stars" aria-label={`${got} of 3 stars`}>
                {[0, 1, 2].map((k) => (
                  <Star
                    key={k}
                    size={10}
                    fill={k < got ? '#ffcc00' : 'transparent'}
                    color={k < got ? '#ffcc00' : 'rgba(255,255,255,0.28)'}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mission Bar */}
      <div className="cos-mission-bar">
        <div className="cos-mission-goal">
          <span className={`cos-tier-badge ${mission.boss ? 'is-boss' : ''}`}>
            {mission.boss ? 'Challenge Boss' : `Mission ${mission.id} · ${mission.tierLabel}`}
          </span>
          <div className="cos-goal-math">
            <span>Make </span>
            <MathFormula math={`\\textcolor{#30d158}{${mission.target}}`} />
            <span> the subject of </span>
            <MathFormula math={eqL(parseEquation(mission.eq))} />
          </div>
        </div>

        <div className="cos-mission-meta">
          <div className={`cos-step-counter tabular-nums ${stepsCount > mission.par ? 'is-over' : ''}`}>
            <span>
              Steps <strong>{stepsCount}</strong>
            </span>
            <small>Par {mission.par}</small>
          </div>
          <button
            type="button"
            className="cos-hint-btn"
            onClick={() => {
              setHintUsed(true);
              setHintChoice(null);
              setHintOpen(true);
            }}
          >
            <Lightbulb size={14} />
            <span>Think-First Hint</span>
          </button>
        </div>
      </div>

      {/* Feedback + Guided Adviser Strip */}
      <div className={`cos-comms cos-comms--${feedback.tone}`} aria-live="polite">
        <span className="cos-comms-dot" />
        <div className="cos-comms-body">
          <div className="cos-comms-fb">
            <RichMathText text={feedback.msg} />
          </div>
          <div className="cos-comms-guide">
            {mission.level === 1 ? (
              <>
                <span className="cos-guide-label">NEXT STEP:</span>{' '}
                <RichMathText text={guideText} />
              </>
            ) : (
              <span style={{ opacity: 0.72 }}>
                Independent mode — use the Think-First Hint button if you get stuck.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Two-Bay Equation Board + Working Log */}
      <div className="cos-workspace">
        <div className="cos-board-col">
          <motion.div
            key={boardShake}
            animate={boardShake > 0 ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
            transition={{ duration: 0.3 }}
            className={`cos-board ${activeTool ? 'is-tool-active' : ''}`}
          >
            {renderSideBay('L')}

            <div className="cos-port">
              <div className="cos-eq-badge" aria-hidden="true">
                =
              </div>
              <button
                type="button"
                className="cos-swap-btn"
                onClick={() => {
                  setSelected(null);
                  commitMove(swapSides(eq));
                }}
                title="Swap left and right sides"
              >
                <ArrowLeftRight size={14} />
                <span>Swap</span>
              </button>
            </div>

            {renderSideBay('R')}
          </motion.div>

          {/* Tool Dock */}
          <div className="cos-rail">
            <div className="cos-rail-tools">
              <button
                type="button"
                className={`cos-tool-btn ${activeTool === 'cut' ? 'is-active' : ''}`}
                onClick={() => {
                  setSelected(null);
                  setActiveTool((t) => (t === 'cut' ? null : 'cut'));
                }}
                title="Split a term into multiplier chips (or join back)"
              >
                <Scissors size={14} />
                <span>Cut / Join</span>
              </button>
              <button
                type="button"
                className={`cos-tool-btn ${activeTool === 'expand' ? 'is-active' : ''}`}
                onClick={() => {
                  setSelected(null);
                  setActiveTool((t) => (t === 'expand' ? null : 'expand'));
                }}
                title="Expand brackets on a card"
              >
                <Brackets size={14} />
                <span>Expand</span>
              </button>
              <button
                type="button"
                className={`cos-tool-btn ${activeTool === 'factor' ? 'is-active' : ''}`}
                onClick={() => {
                  setSelected(null);
                  setActiveTool((t) => (t === 'factor' ? null : 'factor'));
                }}
                title="Extract common factor on a side"
              >
                <Combine size={14} />
                <span>Factor</span>
              </button>
            </div>

            <div className="cos-rail-actions">
              <button
                type="button"
                className="cos-tool-btn"
                disabled={!undoStack.length}
                onClick={handleUndo}
                aria-label="Undo"
                title="Undo"
              >
                <Undo2 size={14} />
              </button>
              <button
                type="button"
                className="cos-tool-btn"
                disabled={!redoStack.length}
                onClick={handleRedo}
                aria-label="Redo"
                title="Redo"
              >
                <Redo2 size={14} />
              </button>
              <button
                type="button"
                className="cos-tool-btn"
                onClick={() => loadMission(missionIdx)}
                aria-label="Reset mission"
                title="Reset mission"
              >
                <RotateCcw size={14} />
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                className="cos-submit-btn"
                onClick={handleSubmit}
              >
                <CheckCircle2 size={15} />
                <span>Check Answer</span>
              </motion.button>
            </div>
          </div>

          {activeTool && (
            <div className="cos-tool-banner">
              <Sparkles size={13} />
              <span>
                <strong>
                  {activeTool === 'cut'
                    ? 'Cut Tool active:'
                    : activeTool === 'expand'
                    ? 'Expand Tool active:'
                    : 'Factor Tool active:'}
                </strong>{' '}
                Tap any TOP card to apply it, or click the tool button again to cancel.
              </span>
            </div>
          )}
        </div>

        {/* Live Working Log & Star Goals */}
        <aside className="cos-log">
          <div className="cos-log-title">Working Log</div>
          <ol ref={workingEndRef} className="cos-log-list">
            {working.map((line, i) => (
              <li key={i} className={i === working.length - 1 ? 'is-latest' : ''}>
                <span className="cos-log-num tabular-nums">{i + 1}</span>
                <div className="cos-log-math">
                  <MathFormula math={line} />
                </div>
              </li>
            ))}
          </ol>

          <div className="cos-goals">
            <div className="cos-log-title" style={{ marginBottom: 8 }}>
              Star Goals
            </div>
            <div className={`cos-goal-row ${winStars?.[0] ? 'is-met' : ''}`}>
              <Star size={13} fill={winStars?.[0] ? '#ffcc00' : 'transparent'} color="#ffcc00" />
              <span>
                Isolate <MathFormula math={mission.target} /> on the left
              </span>
            </div>
            <div className={`cos-goal-row ${stepsCount <= mission.par ? 'is-met' : ''}`}>
              <Star
                size={13}
                fill={stepsCount <= mission.par ? '#ffcc00' : 'transparent'}
                color="#ffcc00"
              />
              <span>Par: {mission.par} steps or fewer</span>
            </div>
            <div className={`cos-goal-row ${!hintUsed ? 'is-met' : ''}`}>
              <Star size={13} fill={!hintUsed ? '#ffcc00' : 'transparent'} color="#ffcc00" />
              <span>No hint used</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Mission Complete Banner */}
      <AnimatePresence>
        {winStars && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.38, ease: APPLE_EASE }}
            className="cos-win-banner"
          >
            <div style={{ position: 'relative' }}>
              <SuccessBurst active />
              <div className="cos-win-head">
                <Trophy size={20} color="#ffcc00" />
                <strong>
                  {mission.boss ? 'Challenge Boss Defeated!' : `Mission ${mission.id} Complete!`}
                </strong>
              </div>
              <div className="cos-win-stars">
                {winStars.map((got, k) => (
                  <span key={k} className={`cos-win-star-pill ${got ? 'is-got' : ''}`}>
                    <Star
                      size={14}
                      fill={got ? '#ffcc00' : 'transparent'}
                      color={got ? '#ffcc00' : 'rgba(255,255,255,0.35)'}
                    />
                    <span>
                      {k === 0
                        ? 'Cleared'
                        : k === 1
                        ? `Par ≤ ${mission.par}`
                        : 'No Hint'}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <div className="cos-win-eq">
              <MathFormula math={eqL(eq, hlColor)} display />
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="cos-tool-btn"
                onClick={() => loadMission(missionIdx)}
              >
                <RotateCcw size={14} />
                <span>Play Again</span>
              </button>
              {missionIdx < SIMULATOR_MISSIONS.length - 1 && (
                <button
                  type="button"
                  className="cos-submit-btn"
                  onClick={() => loadMission(missionIdx + 1)}
                >
                  <span>Next Mission ({SIMULATOR_MISSIONS[missionIdx + 1].id})</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Think-First Hint Modal */}
      <AnimatePresence>
        {hintOpen && (
          <motion.div
            className="apple-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setHintOpen(false)}
          >
            <motion.div
              className="apple-modal-card"
              style={{ maxWidth: 540 }}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.28, ease: APPLE_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="apple-modal-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="apple-modal-icon" style={{ background: 'rgba(255,149,0,0.14)', color: '#b25000' }}>
                    <Lightbulb size={18} />
                  </span>
                  <div>
                    <h3 className="apple-modal-title">Think First</h3>
                    <p className="apple-modal-sub">
                      Pick the legal strategy before revealing your next move.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="apple-icon-btn"
                  onClick={() => setHintOpen(false)}
                  aria-label="Close hint"
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ fontWeight: 600, marginBottom: 14, fontSize: '0.96rem' }}>
                <RichMathText text={mission.hint.q} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(['A', 'B'] as const).map((choice) => {
                  const chosen = hintChoice === choice;
                  const correct = choice === mission.hint.correct;
                  return (
                    <button
                      key={choice}
                      type="button"
                      className={`quiz-option ${
                        hintChoice
                          ? correct
                            ? 'is-correct'
                            : chosen
                            ? 'is-wrong'
                            : ''
                          : ''
                      }`}
                      onClick={() => setHintChoice(choice)}
                    >
                      <span className="quiz-option-letter">{choice}</span>
                      <span className="quiz-option-body">
                        <RichMathText text={mission.hint[choice]} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {hintChoice && (
                <div
                  className={`quiz-feedback ${
                    hintChoice === mission.hint.correct
                      ? 'quiz-feedback--correct'
                      : 'quiz-feedback--wrong'
                  }`}
                  style={{ marginTop: 14 }}
                >
                  <div className="quiz-feedback-text">
                    <RichMathText
                      text={hintChoice === 'A' ? mission.hint.fbA : mission.hint.fbB}
                    />
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      paddingTop: 10,
                      borderTop: '1px solid rgba(0,0,0,0.08)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <strong>Recommended next move: </strong>
                    <RichMathText text={guideText} />
                  </div>
                </div>
              )}

              <div className="apple-modal-actions" style={{ marginTop: 16 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Using a hint hides the 3rd star for this attempt.
                </span>
                <button
                  type="button"
                  className="apple-pill-btn apple-pill-btn--primary"
                  onClick={() => setHintOpen(false)}
                >
                  Back to Board
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChangeOfSubjectSimulator;
