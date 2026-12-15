import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Lightbulb,
  RotateCcw,
  Sparkles,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { ChapterId } from '../data/chapters';
import { useProgress } from '../lib/progress';
import {
  CustomQuestionItem,
  fetchChapterCustomQuestions,
  getStudentAccount,
  openAuthModal,
  submitQuizAttempt,
  subscribeStudentAccount,
} from '../lib/api';
import { RichMathText } from './MathFormula';
import { APPLE_EASE, SuccessBurst } from './MotionPrimitives';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  isTeacherExtra?: boolean;
}

export interface PracticeQuizProps {
  chapterId: ChapterId;
  title?: string;
  questions: QuizQuestion[];
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const PracticeQuiz: React.FC<PracticeQuizProps> = ({
  chapterId,
  title,
  questions,
}) => {
  const { recordQuizResult, progress, completedQuizzesCount, totalChapters } = useProgress();
  const [extraQuestions, setExtraQuestions] = useState<CustomQuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const [syncState, setSyncState] = useState<'idle' | 'synced' | 'guest'>('idle');
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [signedInUser, setSignedInUser] = useState(() => getStudentAccount());

  useEffect(() => {
    return subscribeStudentAccount(() => {
      const next = getStudentAccount();
      setSignedInUser(next);
      if (next) {
        setSyncState('synced');
        setShowSavePrompt(false);
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    fetchChapterCustomQuestions(chapterId)
      .then((list) => {
        if (active) setExtraQuestions(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [chapterId]);

  const allQuestions: QuizQuestion[] = useMemo(
    () => [
      ...questions,
      ...extraQuestions.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.correctIndex,
        hint: q.hint,
        explanation: q.explanation,
        isTeacherExtra: true,
      })),
    ],
    [questions, extraQuestions]
  );

  if (allQuestions.length === 0) return null;

  const safeIdx = Math.min(currentIdx, allQuestions.length - 1);
  const currentQ = allQuestions[safeIdx];
  const selectedIdx = answers[safeIdx];
  const hasAnswered = selectedIdx !== undefined;
  const isCorrect = hasAnswered && selectedIdx === currentQ.correctIndex;

  const score = allQuestions.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const percent = Math.round((score / allQuestions.length) * 100);
  const mastered = percent >= 70;
  const bestPercent = progress[chapterId]?.bestPercent ?? 0;

  const handleSelectOption = (optIdx: number) => {
    if (hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [safeIdx]: optIdx }));
    if (optIdx === currentQ.correctIndex) {
      setBurstKey((k) => k + 1);
    }
  };

  const handleNext = () => {
    setShowHint(false);
    if (safeIdx + 1 < allQuestions.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      recordQuizResult(chapterId, score, allQuestions.length);
      setFinished(true);
      const details = allQuestions.map((q, idx) => ({
        questionId: q.id,
        prompt: q.prompt,
        selectedIndex: answers[idx] ?? -1,
        isCorrect: answers[idx] === q.correctIndex,
      }));
      submitQuizAttempt({
        chapterId,
        score,
        total: allQuestions.length,
        answers: details,
      })
        .then((res) => {
          if (res.synced) {
            setSyncState('synced');
          } else if (res.requiresSignIn) {
            setSyncState('guest');
            setShowSavePrompt(true);
          }
        })
        .catch(() => {
          if (!getStudentAccount()) {
            setSyncState('guest');
            setShowSavePrompt(true);
          }
        });
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIdx(0);
    setShowHint(false);
    setFinished(false);
    setSyncState('idle');
    setShowSavePrompt(false);
  };

  const allSixDone = completedQuizzesCount >= totalChapters;

  if (finished) {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - percent / 100);

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: APPLE_EASE }}
        className="quiz-shell"
      >
        <div className="quiz-summary">
          <div className="quiz-summary-ring" style={{ position: 'relative' }}>
            <SuccessBurst active={mastered} />
            <svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="rgba(0,0,0,0.08)"
                strokeWidth="10"
              />
              <motion.circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={mastered ? '#1d8348' : 'var(--chapter-accent)'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.9, ease: APPLE_EASE }}
                transform="rotate(-90 66 66)"
              />
            </svg>
            <div className="quiz-summary-score">
              <span className="quiz-summary-pct tabular-nums">{percent}%</span>
              <span className="quiz-summary-frac tabular-nums">
                {score} / {allQuestions.length}
              </span>
            </div>
          </div>

          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 12px',
                borderRadius: 980,
                fontSize: '0.8rem',
                fontWeight: 600,
                background: mastered ? 'var(--apple-green-soft)' : 'var(--chapter-accent-soft)',
                color: mastered ? 'var(--apple-green)' : 'var(--chapter-accent)',
                marginBottom: 10,
              }}
            >
              <Award size={15} />
              <span>{mastered ? 'Chapter Mastered!' : 'Good Effort — Aim for 70%+'}</span>
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.5rem',
                letterSpacing: '-0.025em',
                margin: '0 0 6px',
              }}
            >
              {mastered
                ? 'Outstanding command of this chapter.'
                : 'Review the explanations below and try once more.'}
            </h3>
            <p
              style={{
                margin: 0,
                color: 'var(--text-secondary)',
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <span>
                Best recorded score:{' '}
                <strong className="tabular-nums">{Math.max(bestPercent, percent)}%</strong>
              </span>
              {signedInUser && syncState === 'synced' && (
                <span className="sync-status-pill" style={{ background: 'var(--apple-green-soft)', color: 'var(--apple-green)', borderColor: 'transparent' }}>
                  <Cloud size={12} />
                  <span>Saved to {signedInUser.name}&apos;s account</span>
                </span>
              )}
            </p>
          </div>

          {/* Ask Guest Student After Finishing: Would you like to save your progress? */}
          <AnimatePresence>
            {!signedInUser && showSavePrompt && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: APPLE_EASE }}
                className="save-progress-card"
              >
                <div className="save-progress-card-head">
                  <span className="save-progress-card-icon">
                    <Cloud size={18} />
                  </span>
                  <div style={{ textAlign: 'left' }}>
                    <strong>
                      {allSixDone
                        ? 'You finished all 6 chapters! Would you like to save your progress?'
                        : 'Would you like to save your progress?'}
                    </strong>
                    <p>
                      Create a free student account or sign in so your scores are saved to the
                      cloud and shared with your teacher across devices.
                    </p>
                  </div>
                </div>
                <div className="save-progress-card-actions">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    className="apple-pill-btn apple-pill-btn--primary"
                    onClick={() =>
                      openAuthModal({
                        mode: 'register',
                        reason: 'Create an account or sign in to save your completed quiz scores to the cloud.',
                      })
                    }
                  >
                    <UserPlus size={15} />
                    <span>Yes, Save My Progress</span>
                  </motion.button>
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-btn--secondary"
                    onClick={() => setShowSavePrompt(false)}
                  >
                    <span>Not now</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="quiz-review-list">
            {allQuestions.map((q, idx) => {
              const ok = answers[idx] === q.correctIndex;
              return (
                <div key={q.id} className="quiz-review-row">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      Q{idx + 1}.{' '}
                      {q.isTeacherExtra && (
                        <span className="teacher-extra-badge">Teacher Extra</span>
                      )}{' '}
                      <RichMathText text={q.prompt} />
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.83rem' }}>
                      Correct answer:{' '}
                      <strong>
                        <RichMathText text={q.options[q.correctIndex]} />
                      </strong>
                    </div>
                  </div>
                  <span style={{ flexShrink: 0, marginTop: 2 }}>
                    {ok ? (
                      <CheckCircle2 size={18} color="#1d8348" />
                    ) : (
                      <XCircle size={18} color="#d70015" />
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              className="apple-pill-btn apple-pill-btn--primary"
              onClick={handleRetry}
            >
              <RotateCcw size={15} />
              <span>Try Quiz Again</span>
            </motion.button>

            {!signedInUser && !showSavePrompt && (
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--secondary"
                onClick={() =>
                  openAuthModal({
                    mode: 'register',
                    reason: 'Save your completed quiz scores permanently to your account.',
                  })
                }
              >
                <Cloud size={15} />
                <span>Save Progress to Account</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, ease: APPLE_EASE }}
      className="quiz-shell"
    >
      {title && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--chapter-accent)',
            }}
          >
            {title}
          </span>
          {extraQuestions.length > 0 && (
            <span className="teacher-extra-badge">
              <Sparkles size={11} />+{extraQuestions.length} Teacher Extra
            </span>
          )}
        </div>
      )}

      <div className="quiz-topbar">
        <span className="quiz-counter">
          Question {safeIdx + 1} of {allQuestions.length}
          {bestPercent > 0 ? ` · Best ${bestPercent}%` : ''}
        </span>

        <div className="quiz-dots" role="navigation" aria-label="Quiz progress">
          {allQuestions.map((q, idx) => {
            const ans = answers[idx];
            const statusClass =
              idx === safeIdx
                ? 'is-current'
                : ans === undefined
                ? ''
                : ans === q.correctIndex
                ? 'is-correct'
                : 'is-wrong';
            return (
              <button
                key={q.id}
                type="button"
                className={`quiz-dot ${statusClass}`}
                onClick={() => {
                  setCurrentIdx(idx);
                  setShowHint(false);
                }}
                aria-label={`Go to question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentQ.id}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.25, ease: APPLE_EASE }}
        >
          <div className="quiz-prompt">
            {currentQ.isTeacherExtra && (
              <div style={{ marginBottom: 8 }}>
                <span className="teacher-extra-badge">
                  <Sparkles size={11} />
                  Teacher Bonus Question
                </span>
              </div>
            )}
            <RichMathText text={currentQ.prompt} />
          </div>

          <div className="quiz-options">
            {currentQ.options.map((opt, optIdx) => {
              let stateClass = '';
              if (hasAnswered) {
                if (optIdx === currentQ.correctIndex) {
                  stateClass = 'is-correct';
                } else if (optIdx === selectedIdx) {
                  stateClass = 'is-wrong';
                }
              }
              const isSelectedWrong = hasAnswered && optIdx === selectedIdx && !isCorrect;
              const isSelectedCorrect = hasAnswered && optIdx === selectedIdx && isCorrect;

              return (
                <motion.button
                  key={optIdx}
                  type="button"
                  disabled={hasAnswered}
                  whileHover={!hasAnswered ? { scale: 1.01, y: -1 } : undefined}
                  whileTap={!hasAnswered ? { scale: 0.985 } : undefined}
                  animate={
                    isSelectedWrong
                      ? { x: [0, -6, 6, -4, 4, 0] }
                      : isSelectedCorrect
                      ? { scale: [1, 1.02, 1] }
                      : undefined
                  }
                  transition={{ duration: 0.36, ease: APPLE_EASE }}
                  className={`quiz-option ${stateClass}`}
                  style={{ position: 'relative' }}
                  onClick={() => handleSelectOption(optIdx)}
                >
                  <span className="quiz-option-letter">
                    {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                  </span>
                  <span className="quiz-option-body">
                    <RichMathText text={opt} />
                  </span>
                  {isSelectedCorrect && <SuccessBurst key={burstKey} active />}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {showHint && !hasAnswered && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: APPLE_EASE }}
            className="drill-hint-box"
          >
            <strong style={{ marginRight: 6, color: '#b25000' }}>Hint:</strong>
            <RichMathText text={currentQ.hint} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hasAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: APPLE_EASE }}
            className={`quiz-feedback ${
              isCorrect ? 'quiz-feedback--correct' : 'quiz-feedback--wrong'
            }`}
          >
            <div className="quiz-feedback-title">
              {isCorrect ? (
                <>
                  <CheckCircle2 size={18} />
                  <span>Correct!</span>
                </>
              ) : (
                <>
                  <XCircle size={18} />
                  <span>Not quite — check the worked steps</span>
                </>
              )}
            </div>
            <div className="quiz-feedback-text">
              <RichMathText text={currentQ.explanation} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="quiz-footer">
        <div>
          {!hasAnswered && currentQ.hint && (
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              className="apple-pill-btn apple-pill-btn--secondary"
              onClick={() => setShowHint((v) => !v)}
            >
              <Lightbulb size={15} />
              <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
            </motion.button>
          )}
        </div>

        <motion.button
          whileHover={hasAnswered ? { scale: 1.02 } : undefined}
          whileTap={hasAnswered ? { scale: 0.97 } : undefined}
          type="button"
          disabled={!hasAnswered}
          className="apple-pill-btn apple-pill-btn--primary"
          onClick={handleNext}
        >
          <span>
            {safeIdx + 1 < allQuestions.length ? 'Next Question' : 'See Results'}
          </span>
          <ChevronRight size={16} />
        </motion.button>
      </div>
    </motion.div>
  );
};
