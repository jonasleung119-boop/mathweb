import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ChapterId } from '../data/chapters';
import { useProgress } from '../lib/progress';
import { RichMathText } from './MathFormula';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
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
  const { recordQuizResult, progress } = useProgress();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) return null;

  const currentQ = questions[currentIdx];
  const selectedIdx = answers[currentIdx];
  const hasAnswered = selectedIdx !== undefined;
  const isCorrect = hasAnswered && selectedIdx === currentQ.correctIndex;

  const score = questions.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const percent = Math.round((score / questions.length) * 100);
  const mastered = percent >= 70;
  const bestPercent = progress[chapterId]?.bestPercent ?? 0;

  const handleSelectOption = (optIdx: number) => {
    if (hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
  };

  const handleNext = () => {
    setShowHint(false);
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      recordQuizResult(chapterId, score, questions.length);
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIdx(0);
    setShowHint(false);
    setFinished(false);
  };

  if (finished) {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - percent / 100);

    return (
      <div className="quiz-shell">
        <div className="quiz-summary">
          <div className="quiz-summary-ring">
            <svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="rgba(0,0,0,0.08)"
                strokeWidth="10"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={mastered ? '#1d8348' : 'var(--chapter-accent)'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 66 66)"
                style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </svg>
            <div className="quiz-summary-score">
              <span className="quiz-summary-pct tabular-nums">{percent}%</span>
              <span className="quiz-summary-frac tabular-nums">
                {score} / {questions.length}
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
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Best recorded score: <strong className="tabular-nums">{Math.max(bestPercent, percent)}%</strong>
            </p>
          </div>

          <div className="quiz-review-list">
            {questions.map((q, idx) => {
              const ok = answers[idx] === q.correctIndex;
              return (
                <div key={q.id} className="quiz-review-row">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      Q{idx + 1}. <RichMathText text={q.prompt} />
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

          <button
            type="button"
            className="apple-pill-btn apple-pill-btn--primary"
            onClick={handleRetry}
          >
            <RotateCcw size={15} />
            <span>Try Quiz Again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-shell">
      {title && (
        <div
          style={{
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'var(--chapter-accent)',
            marginBottom: 10,
          }}
        >
          {title}
        </div>
      )}

      <div className="quiz-topbar">
        <span className="quiz-counter">
          Question {currentIdx + 1} of {questions.length}
          {bestPercent > 0 ? ` · Best ${bestPercent}%` : ''}
        </span>

        <div className="quiz-dots" role="navigation" aria-label="Quiz progress">
          {questions.map((q, idx) => {
            const ans = answers[idx];
            const statusClass =
              idx === currentIdx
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

      <div className="quiz-prompt">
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

          return (
            <button
              key={optIdx}
              type="button"
              disabled={hasAnswered}
              className={`quiz-option ${stateClass}`}
              onClick={() => handleSelectOption(optIdx)}
            >
              <span className="quiz-option-letter">
                {OPTION_LETTERS[optIdx] ?? optIdx + 1}
              </span>
              <span className="quiz-option-body">
                <RichMathText text={opt} />
              </span>
            </button>
          );
        })}
      </div>

      {showHint && !hasAnswered && (
        <div className="drill-hint-box">
          <strong style={{ marginRight: 6, color: '#b25000' }}>Hint:</strong>
          <RichMathText text={currentQ.hint} />
        </div>
      )}

      {hasAnswered && (
        <div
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
        </div>
      )}

      <div className="quiz-footer">
        <div>
          {!hasAnswered && currentQ.hint && (
            <button
              type="button"
              className="apple-pill-btn apple-pill-btn--secondary"
              onClick={() => setShowHint((v) => !v)}
            >
              <Lightbulb size={15} />
              <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={!hasAnswered}
          className="apple-pill-btn apple-pill-btn--primary"
          onClick={handleNext}
        >
          <span>
            {currentIdx + 1 < questions.length ? 'Next Question' : 'See Results'}
          </span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
