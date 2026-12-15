import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  MessageCircleQuestion,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CHAPTERS, ChapterId } from '../data/chapters';
import {
  AnnouncementItem,
  CustomQuestionItem,
  DoubtItem,
  TeacherOverviewData,
  changeTeacherPassword,
  createTeacherAnnouncement,
  createTeacherQuestion,
  deleteTeacherAnnouncement,
  deleteTeacherDoubt,
  deleteTeacherQuestion,
  downloadTeacherCsv,
  fetchTeacherAnnouncements,
  fetchTeacherDoubts,
  fetchTeacherOverview,
  fetchTeacherQuestions,
  getTeacherToken,
  setTeacherToken,
  teacherLogin,
  toggleTeacherAnnouncement,
  updateTeacherDoubt,
} from '../lib/api';
import { RichMathText } from '../components/MathFormula';
import {
  APPLE_EASE,
  APPLE_SPRING_SNAPPY,
  HeroParallaxAura,
  SpotlightSurface,
} from '../components/MotionPrimitives';

type TeacherTab = 'overview' | 'doubts' | 'announcements' | 'questions';

export const TeacherDashboardPage: React.FC = () => {
  const [authed, setAuthed] = useState<boolean>(() => Boolean(getTeacherToken()));
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<TeacherTab>('overview');
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState<TeacherOverviewData | null>(null);
  const [doubts, setDoubts] = useState<DoubtItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [questions, setQuestions] = useState<CustomQuestionItem[]>([]);

  // Password change modal
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currPw, setCurrPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwStatus, setPwStatus] = useState<{ ok?: boolean; msg: string } | null>(null);

  // Overview filters
  const [classFilter, setClassFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Doubts reply state
  const [doubtFilter, setDoubtFilter] = useState<'all' | 'open' | 'answered'>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annChapter, setAnnChapter] = useState<string>('');
  const [annPriority, setAnnPriority] = useState<'info' | 'reminder' | 'exam'>('info');

  // Custom question form
  const [qChapter, setQChapter] = useState<ChapterId>('ch2');
  const [qPrompt, setQPrompt] = useState('');
  const [qOptions, setQOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState(0);
  const [qHint, setQHint] = useState('');
  const [qExplanation, setQExplanation] = useState('');
  const [qMsg, setQMsg] = useState('');

  useEffect(() => {
    document.title = 'Teacher Studio — S2 Mathematics';
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, dbts, anns, qs] = await Promise.all([
        fetchTeacherOverview(),
        fetchTeacherDoubts(),
        fetchTeacherAnnouncements(),
        fetchTeacherQuestions(),
      ]);
      setOverview(ov);
      setDoubts(dbts);
      setAnnouncements(anns);
      setQuestions(qs);
    } catch (err) {
      if (err instanceof Error && /401|Unauthorized/i.test(err.message)) {
        setTeacherToken(null);
        setAuthed(false);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      refreshAll();
    }
  }, [authed, refreshAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    const res = await teacherLogin(passcode);
    setLoggingIn(false);
    if (res.ok) {
      setAuthed(true);
      setPasscode('');
    } else {
      setLoginError(res.error || 'Authentication failed.');
    }
  };

  const handleLogout = () => {
    setTeacherToken(null);
    setAuthed(false);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);
    const res = await changeTeacherPassword(currPw, newPw);
    if (res.ok) {
      setPwStatus({ ok: true, msg: 'Teacher password updated and hashed in D1.' });
      setCurrPw('');
      setNewPw('');
    } else {
      setPwStatus({ ok: false, msg: res.error || 'Update failed.' });
    }
  };

  const availableClasses = useMemo(() => {
    if (!overview) return [];
    return Array.from(new Set(overview.roster.map((s) => s.className).filter(Boolean))).sort();
  }, [overview]);

  const filteredRoster = useMemo(() => {
    if (!overview) return [];
    return overview.roster.filter((s) => {
      if (classFilter !== 'ALL' && s.className !== classFilter) return false;
      if (
        searchQuery.trim() &&
        !s.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
        !(s.username || '').toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
        !s.className.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [overview, classFilter, searchQuery]);

  const filteredDoubts = useMemo(() => {
    return doubts.filter((d) => {
      if (doubtFilter === 'open') return !d.teacherReply;
      if (doubtFilter === 'answered') return Boolean(d.teacherReply);
      return true;
    });
  }, [doubts, doubtFilter]);

  const handleSendReply = async (id: number) => {
    const text = (replyDrafts[id] ?? '').trim();
    if (!text) return;
    await updateTeacherDoubt(id, { teacherReply: text });
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
    refreshAll();
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    await createTeacherAnnouncement({
      title: annTitle.trim(),
      body: annBody.trim(),
      chapterId: annChapter || null,
      priority: annPriority,
    });
    setAnnTitle('');
    setAnnBody('');
    setAnnChapter('');
    setAnnPriority('info');
    refreshAll();
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setQMsg('');
    if (!qPrompt.trim() || qOptions.some((o) => !o.trim()) || !qExplanation.trim()) {
      setQMsg('Please complete the question prompt, all 4 options, and the worked explanation.');
      return;
    }
    await createTeacherQuestion({
      chapterId: qChapter,
      prompt: qPrompt.trim(),
      options: qOptions.map((o) => o.trim()),
      correctIndex: qCorrect,
      hint: qHint.trim(),
      explanation: qExplanation.trim(),
    });
    setQPrompt('');
    setQOptions(['', '', '', '']);
    setQCorrect(0);
    setQHint('');
    setQExplanation('');
    setQMsg('Added! Students will now see this bonus question in the chapter Practice Quiz.');
    refreshAll();
  };

  // Teacher Password Gate (verified directly against salted PBKDF2 hash in D1)
  if (!authed) {
    return (
      <main className="teacher-gate-page">
        <HeroParallaxAura variant="home" />
        <div className="apple-container" style={{ position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: APPLE_EASE }}
            className="teacher-gate-card"
          >
            <div className="teacher-gate-icon">
              <GraduationCap size={26} />
            </div>
            <h1 className="teacher-gate-title">Teacher Studio</h1>
            <p className="teacher-gate-sub">
              Sign in with your teacher password to view S2 class analytics, answer student
              doubts, publish announcements, and manage custom practice questions.
            </p>

            <form onSubmit={handleLogin} className="apple-form" style={{ width: '100%', marginTop: 12 }}>
              <label className="apple-field" style={{ textAlign: 'left' }}>
                <span>Teacher Password</span>
                <div className="apple-input-icon-wrap">
                  <Lock size={15} className="apple-input-icon" />
                  <input
                    type="password"
                    className="apple-input apple-input--with-icon"
                    placeholder="Enter teacher password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    autoComplete="current-password"
                    autoFocus
                  />
                </div>
              </label>

              {loginError && <p className="apple-form-error">{loginError}</p>}

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loggingIn}
                className="apple-pill-btn apple-pill-btn--primary"
                style={{ width: '100%', justifyContent: 'center', padding: '12px 20px' }}
              >
                <span>{loggingIn ? 'Verifying…' : 'Sign In to Teacher Studio'}</span>
              </motion.button>
            </form>
          </motion.div>
        </div>
      </main>
    );
  }

  return (
    <main className="teacher-page">
      {/* Header Band */}
      <section className="teacher-header-band">
        <div className="apple-container">
          <div className="teacher-header-row">
            <div>
              <p className="section-eyebrow" style={{ marginBottom: 6 }}>
                Teacher Studio · S2 Mathematics
              </p>
              <h1 className="teacher-title">Class Analytics &amp; Content</h1>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--secondary"
                onClick={refreshAll}
                disabled={loading}
              >
                <RefreshCw size={14} className={loading ? 'spin' : ''} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--secondary"
                onClick={() => {
                  setPwStatus(null);
                  setPwModalOpen(true);
                }}
              >
                <KeyRound size={14} />
                <span>Password</span>
              </button>
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--primary"
                onClick={() => downloadTeacherCsv()}
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                className="apple-pill-btn apple-pill-btn--secondary"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                <span>Lock</span>
              </button>
            </div>
          </div>

          {/* Apple Sliding Segmented Tab Bar */}
          <div className="teacher-tabs-wrap">
            <div className="apple-segmented apple-segmented--motion" role="tablist">
              {(
                [
                  { id: 'overview', label: 'Analytics & Roster', icon: BarChart3 },
                  {
                    id: 'doubts',
                    label: `Student Doubts (${overview?.summary.openDoubts ?? 0})`,
                    icon: MessageCircleQuestion,
                  },
                  { id: 'announcements', label: 'Announcements', icon: Megaphone },
                  { id: 'questions', label: 'Extra Questions', icon: Sparkles },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`apple-segmented-btn ${active ? 'is-active' : ''}`}
                    onClick={() => setTab(item.id)}
                  >
                    {active && (
                      <motion.span
                        layoutId="teacher-tab-pill"
                        className="apple-segmented-pill"
                        transition={APPLE_SPRING_SNAPPY}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Icon size={14} />
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="section-band band-gray" style={{ paddingTop: 40 }}>
        <div className="apple-container">
          <AnimatePresence mode="wait">
            {/* TAB 1: ANALYTICS & ROSTER */}
            {tab === 'overview' && overview && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                style={{ display: 'flex', flexDirection: 'column', gap: 24 }}
              >
                {/* KPI Cards */}
                <div className="teacher-kpi-grid">
                  <SpotlightSurface className="bento-card bento-light teacher-kpi-card">
                    <span className="teacher-kpi-label">
                      <Users size={15} color="#0071e3" /> Registered Students
                    </span>
                    <strong className="teacher-kpi-val tabular-nums">
                      {overview.summary.totalStudents}
                    </strong>
                  </SpotlightSurface>
                  <SpotlightSurface className="bento-card bento-light teacher-kpi-card">
                    <span className="teacher-kpi-label">
                      <CheckCircle2 size={15} color="#1d8348" /> Quiz Attempts
                    </span>
                    <strong className="teacher-kpi-val tabular-nums">
                      {overview.summary.totalAttempts}
                    </strong>
                  </SpotlightSurface>
                  <SpotlightSurface className="bento-card bento-light teacher-kpi-card">
                    <span className="teacher-kpi-label">
                      <BarChart3 size={15} color="#5856d6" /> Class Avg Score
                    </span>
                    <strong className="teacher-kpi-val tabular-nums">
                      {overview.summary.avgPercent}%
                    </strong>
                  </SpotlightSurface>
                  <SpotlightSurface className="bento-card bento-light teacher-kpi-card">
                    <span className="teacher-kpi-label">
                      <MessageCircleQuestion size={15} color="#c94a00" /> Open Doubts
                    </span>
                    <strong className="teacher-kpi-val tabular-nums">
                      {overview.summary.openDoubts}
                    </strong>
                  </SpotlightSurface>
                </div>

                {/* Chapter Mastery Breakdown */}
                <div className="bento-card bento-light">
                  <h2 className="teacher-card-heading">Chapter Mastery Breakdown</h2>
                  <div className="teacher-chapter-bars">
                    {CHAPTERS.map((ch) => {
                      const stat = overview.chapterBreakdown.find((b) => b.chapterId === ch.id);
                      const pct = stat?.avgPercent ?? 0;
                      return (
                        <div key={ch.id} className="teacher-chapter-bar-row">
                          <div className="teacher-chapter-bar-label">
                            <strong style={{ color: ch.accent }}>Ch. {ch.number}</strong>
                            <span>{ch.shortTitle}</span>
                          </div>
                          <div className="teacher-bar-track">
                            <motion.div
                              className="teacher-bar-fill"
                              style={{ background: ch.accent }}
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, pct)}%` }}
                              transition={{ duration: 0.7, ease: APPLE_EASE }}
                            />
                          </div>
                          <div className="teacher-chapter-bar-meta tabular-nums">
                            <strong>{pct}%</strong>
                            <span>
                              {stat?.attempts ?? 0}{' '}
                              {(stat?.attempts ?? 0) === 1 ? 'attempt' : 'attempts'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Student × Chapter Mastery Matrix */}
                <div className="bento-card bento-light">
                  <div className="teacher-table-header">
                    <h2 className="teacher-card-heading" style={{ margin: 0 }}>
                      Student Mastery Matrix
                    </h2>
                    <div className="teacher-table-filters">
                      <div className="apple-input-icon-wrap">
                        <Search size={14} className="apple-input-icon" />
                        <input
                          type="text"
                          className="apple-input apple-input--with-icon"
                          placeholder="Search student or username…"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                      <select
                        className="apple-select"
                        value={classFilter}
                        onChange={(e) => setClassFilter(e.target.value)}
                      >
                        <option value="ALL">All Classes</option>
                        {availableClasses.map((cls) => (
                          <option key={cls} value={cls}>
                            Class {cls}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {filteredRoster.length === 0 ? (
                    <p className="teacher-empty-note" style={{ marginTop: 12 }}>
                      No student records saved yet. Once students save their progress with an
                      account, their scores across all six chapters appear here.
                    </p>
                  ) : (
                    <div className="apple-table-wrap" style={{ marginTop: 16 }}>
                      <table className="apple-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Class</th>
                            {CHAPTERS.map((ch) => (
                              <th key={ch.id}>Ch. {ch.number}</th>
                            ))}
                            <th>Mastered</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRoster.map((s) => (
                            <tr key={s.id}>
                              <td>
                                <strong>{s.name}</strong>
                                {s.username && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                                    @{s.username}
                                  </div>
                                )}
                              </td>
                              <td>
                                {s.className}
                                {s.classNo ? ` (${s.classNo})` : ''}
                              </td>
                              {CHAPTERS.map((ch) => {
                                const cell = s.chapters[ch.id];
                                if (!cell) {
                                  return (
                                    <td key={ch.id} style={{ color: 'var(--text-tertiary)' }}>
                                      —
                                    </td>
                                  );
                                }
                                const ok = cell.bestPercent >= 70;
                                return (
                                  <td key={ch.id}>
                                    <span
                                      className={`score-chip tabular-nums ${
                                        ok ? 'score-chip--pass' : 'score-chip--low'
                                      }`}
                                    >
                                      {cell.bestPercent}%
                                    </span>
                                  </td>
                                );
                              })}
                              <td className="tabular-nums">
                                <strong>{s.masteredCount} / 6</strong>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Hardest Questions Analytics */}
                <div className="bento-card bento-light">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                    <AlertTriangle size={18} color="#c94a00" />
                    <h2 className="teacher-card-heading" style={{ margin: 0 }}>
                      Hardest Questions (Lowest Class Accuracy)
                    </h2>
                  </div>

                  {overview.hardestQuestions.length === 0 ? (
                    <p className="teacher-empty-note">
                      Per-question accuracy heatmaps populate automatically once students save
                      quiz attempts.
                    </p>
                  ) : (
                    <div className="hardest-list">
                      {overview.hardestQuestions.map((q) => (
                        <div key={`${q.chapterId}-${q.questionId}`} className="hardest-row">
                          <div style={{ minWidth: 0 }}>
                            <span className="teacher-chapter-pill">{q.chapterId.toUpperCase()}</span>
                            <div className="hardest-prompt">
                              <RichMathText text={q.prompt} />
                            </div>
                          </div>
                          <div className="hardest-stat tabular-nums">
                            <span
                              className={`score-chip ${
                                q.accuracyPercent >= 70 ? 'score-chip--pass' : 'score-chip--low'
                              }`}
                            >
                              {q.accuracyPercent}% correct
                            </span>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              {q.correctAnswers}/{q.totalAnswers} answers
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB 2: STUDENT DOUBTS */}
            {tab === 'doubts' && (
              <motion.div
                key="doubts"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
              >
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(['all', 'open', 'answered'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`apple-chip ${doubtFilter === f ? 'is-active' : ''}`}
                      onClick={() => setDoubtFilter(f)}
                    >
                      {f === 'all' ? 'All Questions' : f === 'open' ? 'Awaiting Reply' : 'Answered'}
                    </button>
                  ))}
                </div>

                {filteredDoubts.length === 0 ? (
                  <div className="bento-card bento-light">
                    <p className="teacher-empty-note">No student doubts match this filter.</p>
                  </div>
                ) : (
                  filteredDoubts.map((d) => {
                    const draft = replyDrafts[d.id] ?? d.teacherReply ?? '';
                    return (
                      <div key={d.id} className="bento-card bento-light teacher-doubt-item">
                        <div className="doubt-card-meta">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span className="teacher-chapter-pill">
                              {d.chapterId.toUpperCase()}
                            </span>
                            <strong>
                              {d.studentName || d.displayName}
                              {d.className ? ` · ${d.className}` : ''}
                            </strong>
                            {d.isAnonymous && (
                              <span className="doubt-badge doubt-badge--open">
                                <EyeOff size={11} /> Anonymous to peers
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className={`apple-chip ${d.pinned ? 'is-active' : ''}`}
                              onClick={() =>
                                updateTeacherDoubt(d.id, { pinned: !d.pinned }).then(refreshAll)
                              }
                            >
                              <Pin size={12} />
                              <span>{d.pinned ? 'Pinned' : 'Pin'}</span>
                            </button>
                            <button
                              type="button"
                              className="apple-chip"
                              style={{ color: '#d70015' }}
                              onClick={() => deleteTeacherDoubt(d.id).then(refreshAll)}
                            >
                              <Trash2 size={12} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>

                        <div className="doubt-question-text" style={{ margin: '12px 0' }}>
                          <RichMathText text={d.question} />
                        </div>

                        <div className="teacher-reply-composer">
                          <textarea
                            className="apple-textarea"
                            rows={2}
                            placeholder="Write teacher explanation (supports $...$ KaTeX math)…"
                            value={draft}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))
                            }
                          />
                          {draft.includes('$') && (
                            <div className="doubt-math-preview">
                              <span className="doubt-preview-label">Preview</span>
                              <RichMathText text={draft} />
                            </div>
                          )}
                          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              className="apple-pill-btn apple-pill-btn--primary"
                              onClick={() => handleSendReply(d.id)}
                            >
                              <Send size={14} />
                              <span>{d.teacherReply ? 'Update Reply' : 'Publish Reply'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </motion.div>
            )}

            {/* TAB 3: ANNOUNCEMENTS */}
            {tab === 'announcements' && (
              <motion.div
                key="announcements"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="teacher-two-col"
              >
                <form onSubmit={handleCreateAnnouncement} className="bento-card bento-light apple-form">
                  <h2 className="teacher-card-heading">New Class Announcement</h2>

                  <label className="apple-field">
                    <span>Headline</span>
                    <input
                      type="text"
                      className="apple-input"
                      placeholder="e.g. Uniform Test on Ch. 2–5 next Friday"
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      required
                    />
                  </label>

                  <label className="apple-field">
                    <span>Message (supports $...$ math)</span>
                    <textarea
                      className="apple-textarea"
                      rows={3}
                      placeholder="Remind students what to revise or bring…"
                      value={annBody}
                      onChange={(e) => setAnnBody(e.target.value)}
                      required
                    />
                  </label>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="apple-field">
                      <span>Target Page</span>
                      <select
                        className="apple-select"
                        value={annChapter}
                        onChange={(e) => setAnnChapter(e.target.value)}
                      >
                        <option value="">All Pages (Global)</option>
                        {CHAPTERS.map((c) => (
                          <option key={c.id} value={c.id}>
                            Ch. {c.number}: {c.shortTitle}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="apple-field">
                      <span>Style</span>
                      <select
                        className="apple-select"
                        value={annPriority}
                        onChange={(e) =>
                          setAnnPriority(e.target.value as 'info' | 'reminder' | 'exam')
                        }
                      >
                        <option value="info">Info (Blue)</option>
                        <option value="reminder">Reminder (Amber)</option>
                        <option value="exam">Exam / Urgent (Red)</option>
                      </select>
                    </label>
                  </div>

                  <button type="submit" className="apple-pill-btn apple-pill-btn--primary">
                    <Plus size={15} />
                    <span>Publish Announcement</span>
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {announcements.map((a) => (
                    <div key={a.id} className="bento-card bento-light">
                      <div className="doubt-card-meta">
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className="teacher-chapter-pill">
                            {a.chapterId ? a.chapterId.toUpperCase() : 'GLOBAL'}
                          </span>
                          <span className="doubt-badge doubt-badge--open">{a.priority}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="apple-chip"
                            onClick={() =>
                              toggleTeacherAnnouncement(a.id, !a.active).then(refreshAll)
                            }
                          >
                            {a.active ? <Eye size={12} /> : <EyeOff size={12} />}
                            <span>{a.active ? 'Visible' : 'Hidden'}</span>
                          </button>
                          <button
                            type="button"
                            className="apple-chip"
                            style={{ color: '#d70015' }}
                            onClick={() => deleteTeacherAnnouncement(a.id).then(refreshAll)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      <h3 style={{ margin: '10px 0 6px', fontSize: '1.05rem' }}>{a.title}</h3>
                      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        <RichMathText text={a.body} />
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB 4: CUSTOM EXTRA PRACTICE QUESTIONS */}
            {tab === 'questions' && (
              <motion.div
                key="questions"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="teacher-two-col"
              >
                <form onSubmit={handleCreateQuestion} className="bento-card bento-light apple-form">
                  <h2 className="teacher-card-heading">Add Extra Practice Question</h2>

                  <label className="apple-field">
                    <span>Chapter</span>
                    <select
                      className="apple-select"
                      value={qChapter}
                      onChange={(e) => setQChapter(e.target.value as ChapterId)}
                    >
                      {CHAPTERS.map((c) => (
                        <option key={c.id} value={c.id}>
                          Ch. {c.number}: {c.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="apple-field">
                    <span>Question Prompt (supports $...$ KaTeX)</span>
                    <textarea
                      className="apple-textarea"
                      rows={2}
                      placeholder="e.g. Simplify $\dfrac{x^2 - 9}{x - 3}$."
                      value={qPrompt}
                      onChange={(e) => setQPrompt(e.target.value)}
                      required
                    />
                  </label>

                  {qPrompt.includes('$') && (
                    <div className="doubt-math-preview">
                      <span className="doubt-preview-label">Prompt Preview</span>
                      <RichMathText text={qPrompt} />
                    </div>
                  )}

                  <div className="apple-field">
                    <span>Answer Options (select the correct radio button)</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {qOptions.map((opt, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="radio"
                            name="correctOption"
                            checked={qCorrect === idx}
                            onChange={() => setQCorrect(idx)}
                            aria-label={`Mark option ${idx + 1} as correct`}
                          />
                          <input
                            type="text"
                            className="apple-input"
                            placeholder={`Option ${String.fromCharCode(65 + idx)} (e.g. $x + 3$)`}
                            value={opt}
                            onChange={(e) => {
                              const next = [...qOptions] as [string, string, string, string];
                              next[idx] = e.target.value;
                              setQOptions(next);
                            }}
                            required
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <label className="apple-field">
                    <span>Hint (optional)</span>
                    <input
                      type="text"
                      className="apple-input"
                      placeholder="e.g. Factorize the numerator using difference of two squares."
                      value={qHint}
                      onChange={(e) => setQHint(e.target.value)}
                    />
                  </label>

                  <label className="apple-field">
                    <span>Worked Explanation (supports $...$)</span>
                    <textarea
                      className="apple-textarea"
                      rows={2}
                      placeholder="e.g. $\dfrac{(x+3)(x-3)}{x-3} = x + 3$."
                      value={qExplanation}
                      onChange={(e) => setQExplanation(e.target.value)}
                      required
                    />
                  </label>

                  {qMsg && <p className="doubt-status-msg">{qMsg}</p>}

                  <button type="submit" className="apple-pill-btn apple-pill-btn--primary">
                    <Plus size={15} />
                    <span>Add Question to Chapter Quiz</span>
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h3 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    Published Teacher Bonus Questions ({questions.length})
                  </h3>
                  {questions.length === 0 ? (
                    <div className="bento-card bento-light">
                      <p className="teacher-empty-note">
                        No extra teacher questions yet. Add one on the left and it will
                        automatically appear inside that chapter&apos;s Practice Quiz.
                      </p>
                    </div>
                  ) : (
                    questions.map((q) => (
                      <div key={q.id} className="bento-card bento-light">
                        <div className="doubt-card-meta">
                          <span className="teacher-chapter-pill">{q.chapterId.toUpperCase()}</span>
                          <button
                            type="button"
                            className="apple-chip"
                            style={{ color: '#d70015' }}
                            onClick={() => deleteTeacherQuestion(q.id).then(refreshAll)}
                          >
                            <Trash2 size={12} />
                            <span>Remove</span>
                          </button>
                        </div>
                        <div style={{ fontWeight: 600, margin: '10px 0 6px' }}>
                          <RichMathText text={q.prompt} />
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--apple-green)' }}>
                          Correct: <RichMathText text={q.options[q.correctIndex] || ''} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Change Teacher Password Modal */}
      <AnimatePresence>
        {pwModalOpen && (
          <motion.div
            className="apple-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPwModalOpen(false)}
          >
            <motion.div
              className="apple-modal-card"
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.28, ease: APPLE_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="apple-modal-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="apple-modal-icon">
                    <KeyRound size={18} />
                  </span>
                  <div>
                    <h2 className="apple-modal-title">Change Teacher Password</h2>
                    <p className="apple-modal-sub">
                      Stored securely with PBKDF2-SHA256 salting in Cloudflare D1.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="apple-icon-btn"
                  onClick={() => setPwModalOpen(false)}
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handlePasswordChange} className="apple-form">
                <label className="apple-field">
                  <span>Current Password</span>
                  <input
                    type="password"
                    className="apple-input"
                    value={currPw}
                    onChange={(e) => setCurrPw(e.target.value)}
                    required
                  />
                </label>
                <label className="apple-field">
                  <span>New Password (min 6 characters)</span>
                  <input
                    type="password"
                    className="apple-input"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    minLength={6}
                    required
                  />
                </label>
                {pwStatus && (
                  <p className={pwStatus.ok ? 'doubt-status-msg' : 'apple-form-error'}>
                    {pwStatus.msg}
                  </p>
                )}
                <div className="apple-modal-actions">
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-btn--secondary"
                    onClick={() => setPwModalOpen(false)}
                  >
                    Close
                  </button>
                  <button type="submit" className="apple-pill-btn apple-pill-btn--primary">
                    Update Password
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default TeacherDashboardPage;
