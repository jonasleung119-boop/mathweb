import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  EyeOff,
  MessageCircleQuestion,
  Pin,
  Send,
  Sparkles,
} from 'lucide-react';
import { ChapterId, getChapter } from '../data/chapters';
import {
  DoubtItem,
  fetchChapterDoubts,
  getStudentProfile,
  submitDoubt,
} from '../lib/api';
import { RichMathText } from './MathFormula';
import { SectionBand } from './SectionBand';
import { APPLE_EASE } from './MotionPrimitives';

export interface ChapterDoubtBoxProps {
  chapterId: ChapterId;
}

export const ChapterDoubtBox: React.FC<ChapterDoubtBoxProps> = ({ chapterId }) => {
  const chapter = getChapter(chapterId);
  const [doubts, setDoubts] = useState<DoubtItem[]>([]);
  const [question, setQuestion] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [classInput, setClassInput] = useState('2A');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const profile = getStudentProfile();
    if (profile) {
      setNameInput(profile.name);
      setClassInput(profile.className);
    }
    let active = true;
    fetchChapterDoubts(chapterId)
      .then((list) => {
        if (active) setDoubts(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [chapterId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim().length < 4) {
      setStatusMsg('Please write at least a short math question.');
      return;
    }
    setSubmitting(true);
    setStatusMsg('');
    try {
      const profile = getStudentProfile();
      const res = await submitDoubt({
        chapterId,
        question: question.trim(),
        isAnonymous,
        studentName: profile?.name || nameInput.trim() || 'Student',
        className: profile?.className || classInput.trim() || '2A',
      });
      setDoubts((prev) => [res.doubt, ...prev]);
      setQuestion('');
      setStatusMsg(
        res.synced
          ? 'Submitted! Your teacher will reply in the Teacher Dashboard.'
          : 'Saved locally! Connect the Cloudflare Worker API to sync live with your teacher.'
      );
    } catch {
      setStatusMsg('Could not submit your question. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const hasProfile = Boolean(getStudentProfile());

  return (
    <SectionBand
      id="qa-box"
      variant="gray"
      eyebrow="Ask Your Teacher · Q&A"
      title={`Questions on Chapter ${chapter.number}?`}
      subtitle="Stuck on a worksheet step or formula? Post your question below—you can include inline math using $...$ (like $a^2 - b^2$) and even post anonymously to classmates."
    >
      <div className="doubt-layout">
        {/* Composer Card */}
        <motion.form
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: APPLE_EASE }}
          onSubmit={handleSubmit}
          className="doubt-composer"
        >
          <div className="doubt-composer-head">
            <MessageCircleQuestion size={19} color="var(--chapter-accent)" />
            <strong>Submit a Question</strong>
          </div>

          {!hasProfile && (
            <div className="doubt-identity-row">
              <input
                type="text"
                className="apple-input"
                placeholder="Your name (optional)"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={60}
              />
              <input
                type="text"
                className="apple-input"
                placeholder="Class (e.g. 2A)"
                value={classInput}
                onChange={(e) => setClassInput(e.target.value.toUpperCase())}
                maxLength={10}
              />
            </div>
          )}

          <textarea
            className="apple-textarea"
            rows={3}
            placeholder="e.g. Why does $(-2)^4 = 16$ while $-2^4 = -16$?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={800}
          />

          {question.includes('$') && (
            <div className="doubt-math-preview">
              <span className="doubt-preview-label">
                <Sparkles size={12} /> Live Math Preview
              </span>
              <div>
                <RichMathText text={question} />
              </div>
            </div>
          )}

          <div className="doubt-composer-footer">
            <label className="apple-checkbox">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              <EyeOff size={14} />
              <span>Post anonymously to classmates</span>
            </label>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={submitting}
              className="apple-pill-btn apple-pill-btn--primary"
            >
              <Send size={14} />
              <span>{submitting ? 'Sending…' : 'Ask Teacher'}</span>
            </motion.button>
          </div>

          {statusMsg && <p className="doubt-status-msg">{statusMsg}</p>}
        </motion.form>

        {/* Q&A Feed */}
        <div className="doubt-feed">
          <div className="doubt-feed-head">
            <span>Class Q&amp;A ({doubts.length})</span>
            <span className="doubt-feed-hint">Answered &amp; pinned appear first</span>
          </div>

          {doubts.length === 0 ? (
            <div className="doubt-empty">
              No questions on Chapter {chapter.number} yet. Be the first to ask!
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {doubts.map((d) => (
                <motion.article
                  key={d.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: APPLE_EASE }}
                  className={`doubt-card ${d.pinned ? 'doubt-card--pinned' : ''}`}
                >
                  <div className="doubt-card-meta">
                    <span className="doubt-author">
                      {d.displayName || d.studentName || 'Student'}
                      {d.className ? ` · ${d.className}` : ''}
                    </span>
                    <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                      {d.pinned && (
                        <span className="doubt-badge doubt-badge--pinned">
                          <Pin size={11} /> Pinned
                        </span>
                      )}
                      {d.teacherReply ? (
                        <span className="doubt-badge doubt-badge--answered">
                          <CheckCircle2 size={11} /> Answered
                        </span>
                      ) : (
                        <span className="doubt-badge doubt-badge--open">Awaiting Reply</span>
                      )}
                    </div>
                  </div>

                  <div className="doubt-question-text">
                    <RichMathText text={d.question} />
                  </div>

                  {d.teacherReply && (
                    <div className="doubt-reply-box">
                      <span className="doubt-reply-label">Teacher&apos;s Explanation</span>
                      <div className="doubt-reply-text">
                        <RichMathText text={d.teacherReply} />
                      </div>
                    </div>
                  )}
                </motion.article>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </SectionBand>
  );
};
