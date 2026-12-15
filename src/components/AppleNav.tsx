import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, GraduationCap, Menu, User, X } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { hydrateCloudProgress, useProgress } from '../lib/progress';
import {
  AuthModalRequest,
  StudentAccount,
  getStudentAccount,
  restoreStudentSession,
  subscribeAuthModal,
  subscribeStudentAccount,
} from '../lib/api';
import { APPLE_EASE, APPLE_SPRING_SNAPPY, ScrollProgressBar } from './MotionPrimitives';
import { StudentBadgeModal } from './StudentBadgeModal';

export const AppleNav: React.FC = () => {
  const { pathname } = useLocation();
  const { progress } = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalReq, setModalReq] = useState<AuthModalRequest>({});
  const [student, setStudent] = useState<StudentAccount | null>(() => getStudentAccount());

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    // Restore cloud session & progress silently on load if token exists
    restoreStudentSession().then((res) => {
      if (res) {
        setStudent(res.user);
        hydrateCloudProgress(res.progress);
      }
    });

    const unsubUser = subscribeStudentAccount(() => {
      setStudent(getStudentAccount());
    });
    const unsubModal = subscribeAuthModal((req) => {
      setModalReq(req);
      setModalOpen(true);
    });
    return () => {
      unsubUser();
      unsubModal();
    };
  }, []);

  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  return (
    <>
      <header className="apple-nav">
        <div className="apple-nav-inner">
          <Link to="/" className="apple-nav-brand" aria-label="S2 Mathematics Home">
            <motion.span
              whileHover={{ rotate: -6, scale: 1.06 }}
              transition={APPLE_SPRING_SNAPPY}
              className="apple-nav-logo"
              aria-hidden="true"
            >
              ∑2
            </motion.span>
            <span>S2 Mathematics</span>
          </Link>

          <nav className="apple-nav-links" aria-label="Primary navigation">
            <Link
              to="/"
              className={`apple-nav-link ${normalizedPath === '/' ? 'is-active' : ''}`}
            >
              {normalizedPath === '/' && (
                <motion.span
                  layoutId="apple-nav-pill"
                  className="apple-nav-active-pill"
                  transition={APPLE_SPRING_SNAPPY}
                  aria-hidden="true"
                />
              )}
              <span className="apple-nav-link-label">Overview</span>
            </Link>

            {CHAPTERS.map((ch) => {
              const active = normalizedPath === ch.slug;
              const mastered = progress[ch.id]?.mastered;
              return (
                <Link
                  key={ch.id}
                  to={ch.slug}
                  title={`Chapter ${ch.number}: ${ch.title}`}
                  className={`apple-nav-link ${active ? 'is-active' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="apple-nav-pill"
                      className="apple-nav-active-pill"
                      transition={APPLE_SPRING_SNAPPY}
                      aria-hidden="true"
                    />
                  )}
                  <span className="apple-nav-link-label">Ch. {ch.number}</span>
                  {mastered && (
                    <span
                      className="apple-nav-dot"
                      aria-label={`Chapter ${ch.number} mastered`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="apple-nav-utilities">
            <button
              type="button"
              className={`apple-nav-util-btn ${student ? 'has-profile' : ''}`}
              onClick={() => {
                setModalReq({ mode: 'login' });
                setModalOpen(true);
              }}
              title={student ? 'Manage your student account' : 'Sign in or create account'}
            >
              <User size={13} />
              <span>{student ? `${student.className} · ${student.name.split(' ')[0]}` : 'Sign In'}</span>
            </button>

            <Link
              to="/teacher"
              className={`apple-nav-util-btn apple-nav-teacher-btn ${
                normalizedPath === '/teacher' ? 'is-active' : ''
              }`}
              title="Teacher Studio"
            >
              <GraduationCap size={14} />
              <span>Teacher</span>
            </Link>

            <button
              type="button"
              className="apple-nav-mobile-btn"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <ScrollProgressBar />
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: APPLE_EASE }}
            className="apple-nav-drawer"
            aria-label="Mobile navigation"
          >
            <Link
              to="/"
              className={`apple-nav-drawer-link ${normalizedPath === '/' ? 'is-active' : ''}`}
            >
              <span>Overview</span>
              <span className="apple-nav-drawer-meta">All 6 Chapters</span>
            </Link>
            {CHAPTERS.map((ch) => {
              const active = normalizedPath === ch.slug;
              const entry = progress[ch.id];
              return (
                <Link
                  key={ch.id}
                  to={ch.slug}
                  className={`apple-nav-drawer-link ${active ? 'is-active' : ''}`}
                >
                  <span>
                    <strong style={{ color: ch.accent, marginRight: 8 }}>
                      Ch. {ch.number}
                    </strong>
                    {ch.shortTitle}
                  </span>
                  <span className="apple-nav-drawer-meta">
                    {entry?.mastered ? (
                      <>
                        <Check size={14} color="#1d8348" />
                        <span style={{ color: '#1d8348', fontWeight: 600 }}>
                          {entry.bestPercent}%
                        </span>
                      </>
                    ) : (
                      <span>Book {ch.book}</span>
                    )}
                  </span>
                </Link>
              );
            })}
            <div className="apple-nav-drawer-divider" />
            <button
              type="button"
              className="apple-nav-drawer-link"
              style={{ border: 'none', background: 'transparent', textAlign: 'left', width: '100%' }}
              onClick={() => {
                setMenuOpen(false);
                setModalReq({ mode: 'login' });
                setModalOpen(true);
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <User size={15} />
                {student ? `${student.name} (${student.className})` : 'Student Sign In'}
              </span>
              <span className="apple-nav-drawer-meta">
                {student ? 'Cloud Synced' : 'Save Progress'}
              </span>
            </button>
            <Link
              to="/teacher"
              className={`apple-nav-drawer-link ${normalizedPath === '/teacher' ? 'is-active' : ''}`}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <GraduationCap size={16} />
                Teacher Studio
              </span>
              <span className="apple-nav-drawer-meta">Analytics &amp; Q&amp;A</span>
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>

      <StudentBadgeModal
        open={modalOpen}
        initialMode={modalReq.mode ?? 'login'}
        reason={modalReq.reason}
        onClose={() => setModalOpen(false)}
        onSaved={(acc) => setStudent(acc)}
      />
    </>
  );
};
