import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Cloud, Lock, LogOut, Sparkles, User, UserPlus, X } from 'lucide-react';
import {
  StudentAccount,
  getStudentAccount,
  loginStudent,
  logoutStudent,
  registerStudent,
} from '../lib/api';
import {
  getProgressSnapshot,
  hydrateCloudProgress,
  resetAllProgress,
  useProgress,
} from '../lib/progress';
import { APPLE_EASE, APPLE_SPRING_SNAPPY } from './MotionPrimitives';

export interface StudentBadgeModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  reason?: string;
  onClose: () => void;
  onSaved?: (account: StudentAccount | null) => void;
}

const CLASS_PRESETS = ['2H', '2K', '2U', '2G', '2A', '2C'];

export const StudentBadgeModal: React.FC<StudentBadgeModalProps> = ({
  open,
  initialMode = 'login',
  reason,
  onClose,
  onSaved,
}) => {
  const { masteredCount, completedQuizzesCount, totalChapters } = useProgress();
  const [account, setAccount] = useState<StudentAccount | null>(() => getStudentAccount());
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('2A');
  const [classNo, setClassNo] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setAccount(getStudentAccount());
      setMode(initialMode);
      setPassword('');
      setError('');
    }
  }, [open, initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter your username and password.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!className.trim()) {
        setError('Please choose or type your class (e.g. 2A).');
        return;
      }
      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const localProgress = getProgressSnapshot();
      const result =
        mode === 'register'
          ? await registerStudent({
              username: username.trim().toLowerCase(),
              password,
              name: name.trim(),
              className: className.trim().toUpperCase(),
              classNo: classNo ? Number(classNo) : null,
              initialProgress: localProgress,
            })
          : await loginStudent({
              username: username.trim().toLowerCase(),
              password,
              localProgress,
            });

      hydrateCloudProgress(result.progress);
      setAccount(result.user);
      onSaved?.(result.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = () => {
    logoutStudent();
    resetAllProgress();
    setAccount(null);
    onSaved?.(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="apple-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Student Account"
        >
          <motion.div
            className="apple-modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: APPLE_EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="apple-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="apple-modal-icon">
                  {account ? <Cloud size={18} /> : mode === 'register' ? <UserPlus size={18} /> : <User size={18} />}
                </span>
                <div>
                  <h2 className="apple-modal-title">
                    {account
                      ? 'Your Student Account'
                      : mode === 'register'
                      ? 'Create Student Account'
                      : 'Student Sign In'}
                  </h2>
                  <p className="apple-modal-sub">
                    {account
                      ? 'All quiz scores and chapter progress sync automatically to the cloud.'
                      : reason || 'Sign in or create an account to save your progress across devices.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="apple-icon-btn"
                onClick={onClose}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {account ? (
              <div className="apple-form">
                <div className="account-summary-box">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{account.name}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      @{account.username} · Class {account.className}
                      {account.classNo ? ` (${account.classNo})` : ''}
                    </div>
                  </div>
                  <span className="sync-status-pill" style={{ background: 'var(--apple-green-soft)', color: 'var(--apple-green)', borderColor: 'transparent' }}>
                    <Check size={12} /> Synced
                  </span>
                </div>

                <div className="account-stats-row">
                  <div className="account-stat-chip">
                    <span className="tabular-nums">{masteredCount}/{totalChapters}</span>
                    <small>Chapters Mastered</small>
                  </div>
                  <div className="account-stat-chip">
                    <span className="tabular-nums">{completedQuizzesCount}/{totalChapters}</span>
                    <small>Quizzes Completed</small>
                  </div>
                </div>

                <div className="apple-modal-actions">
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-btn--secondary"
                    onClick={handleSignOut}
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-btn--primary"
                    onClick={onClose}
                  >
                    <span>Done</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {(completedQuizzesCount > 0 || masteredCount > 0) && (
                  <div className="save-progress-notice">
                    <Sparkles size={15} color="#0071e3" />
                    <span>
                      Your current session ({completedQuizzesCount} quiz
                      {completedQuizzesCount === 1 ? '' : 'zes'} completed) will be saved
                      automatically once you continue.
                    </span>
                  </div>
                )}

                <div
                  className="apple-segmented apple-segmented--motion"
                  role="tablist"
                  style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: 16 }}
                >
                  {(['register', 'login'] as const).map((tab) => {
                    const active = mode === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`apple-segmented-btn ${active ? 'is-active' : ''}`}
                        onClick={() => {
                          setMode(tab);
                          setError('');
                        }}
                      >
                        {active && (
                          <motion.span
                            layoutId="student-auth-tab"
                            className="apple-segmented-pill"
                            transition={APPLE_SPRING_SNAPPY}
                            aria-hidden="true"
                          />
                        )}
                        <span style={{ position: 'relative', zIndex: 1 }}>
                          {tab === 'register' ? 'Create Account' : 'Sign In'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} className="apple-form">
                  <label className="apple-field">
                    <span>Username</span>
                    <input
                      type="text"
                      className="apple-input"
                      placeholder="e.g. alex.chan"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      maxLength={32}
                      autoFocus
                    />
                  </label>

                  <label className="apple-field">
                    <span>Password</span>
                    <div className="apple-input-icon-wrap">
                      <Lock size={14} className="apple-input-icon" />
                      <input
                        type="password"
                        className="apple-input apple-input--with-icon"
                        placeholder={mode === 'register' ? 'Choose a password (min 4 chars)' : 'Enter your password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                        maxLength={100}
                      />
                    </div>
                  </label>

                  {mode === 'register' && (
                    <>
                      <label className="apple-field">
                        <span>Full Name</span>
                        <input
                          type="text"
                          className="apple-input"
                          placeholder="e.g. Alex Chan"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          maxLength={60}
                        />
                      </label>

                      <div className="apple-field">
                        <span>Class</span>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                          {CLASS_PRESETS.map((cls) => (
                            <button
                              key={cls}
                              type="button"
                              className={`apple-chip ${className === cls ? 'is-active' : ''}`}
                              onClick={() => setClassName(cls)}
                            >
                              {cls}
                            </button>
                          ))}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                          <input
                            type="text"
                            className="apple-input"
                            placeholder="Class (e.g. 2A)"
                            value={className}
                            onChange={(e) => setClassName(e.target.value.toUpperCase())}
                            maxLength={12}
                          />
                          <input
                            type="number"
                            className="apple-input"
                            placeholder="Class No. (optional)"
                            value={classNo}
                            onChange={(e) => setClassNo(e.target.value)}
                            min={1}
                            max={60}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {error && <p className="apple-form-error">{error}</p>}

                  <div className="apple-modal-actions">
                    <button
                      type="button"
                      className="apple-pill-btn apple-pill-btn--secondary"
                      onClick={onClose}
                    >
                      Not Now
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="apple-pill-btn apple-pill-btn--primary"
                    >
                      <Check size={15} />
                      <span>
                        {submitting
                          ? 'Saving…'
                          : mode === 'register'
                          ? 'Create Account & Save'
                          : 'Sign In & Sync'}
                      </span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
