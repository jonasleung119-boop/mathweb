import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Eye,
  GraduationCap,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useProgress } from '../lib/progress';
import { getStudentAccount, openAuthModal, subscribeStudentAccount } from '../lib/api';
import {
  AnnouncementBanner,
  BentoCard,
  BentoGrid,
  HeroParallaxAura,
  MathFormula,
  SectionBand,
  SpotlightSurface,
} from '../components';
import { APPLE_EASE } from '../components/MotionPrimitives';

export const HomePage: React.FC = () => {
  const {
    progress,
    masteredCount,
    visitedCount,
    completedQuizzesCount,
    totalChapters,
    masteryPercent,
    resetProgress,
  } = useProgress();
  const [account, setAccount] = useState(() => getStudentAccount());

  useEffect(() => {
    document.title = 'S2 Mathematics — Interactive Learning Studio';
    return subscribeStudentAccount(() => setAccount(getStudentAccount()));
  }, []);

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - masteryPercent / 100);

  return (
    <main>
      {/* Active Class Announcements */}
      <AnnouncementBanner />

      {/* Apple Editorial Hero with Ambient Parallax Aura */}
      <section className="home-hero">
        <HeroParallaxAura variant="home" />
        <div className="apple-container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="home-hero-inner">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: APPLE_EASE }}
              className="home-hero-pill"
            >
              <Sparkles size={14} color="#0071e3" />
              <span>HK Oxford Secondary 2 · Books 2A &amp; 2B</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.06, ease: APPLE_EASE }}
              className="home-hero-title"
            >
              S2 Mathematics.
              <br />
              <span className="home-hero-gradient">Designed to click.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.14, ease: APPLE_EASE }}
              className="home-hero-subtitle"
            >
              Six core chapters reimagined as hands-on interactive studios—with visual
              proofs, step-by-step Oxford worked examples, common-trap comparisons,
              live Q&amp;A, and mastery quizzes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.54, delay: 0.2, ease: APPLE_EASE }}
              className="home-hero-actions"
            >
              <motion.a
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                href="#chapters"
                className="apple-pill-btn apple-pill-btn--primary"
                style={{ padding: '12px 24px', fontSize: '0.95rem' }}
              >
                <span>Explore 6 Chapters</span>
                <ArrowRight size={16} />
              </motion.a>
              <motion.div whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/ch2"
                  className="apple-pill-btn apple-pill-btn--secondary"
                  style={{ padding: '12px 24px', fontSize: '0.95rem' }}
                >
                  <span>Start Chapter 2</span>
                </Link>
              </motion.div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.23, ease: APPLE_EASE }}
              className="home-hero-credits"
            >
              <span>
                <strong>Made by:</strong>{' '}
                <a
                  href="https://github.com/jonasleung119-boop"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @jonasleung119-boop
                </a>
              </span>
              <span className="home-hero-credits-sep" aria-hidden="true">
                ·
              </span>
              <span>
                <strong>Collaborators:</strong>{' '}
                <a
                  href="https://github.com/rickyy-edu"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @rickyy-edu
                </a>
              </span>
            </motion.p>

            {/* Live Mastery Progress Strip */}
            <SpotlightSurface
              hoverLift={false}
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.64, delay: 0.26, ease: APPLE_EASE }}
              className="home-progress-strip"
            >
              <div
                style={{
                  position: 'relative',
                  width: 64,
                  height: 64,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(0,0,0,0.08)"
                    strokeWidth="5.5"
                  />
                  <motion.circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke={masteryPercent >= 70 ? '#1d8348' : '#0071e3'}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.85, ease: APPLE_EASE }}
                    transform="rotate(-90 32 32)"
                  />
                </svg>
                <span
                  className="tabular-nums"
                  style={{
                    position: 'absolute',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  {masteryPercent}%
                </span>
              </div>

              <div style={{ width: '100%' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <strong style={{ fontSize: '0.95rem', letterSpacing: '-0.015em' }}>
                    Curriculum Mastery Progress
                  </strong>
                  <span
                    className="tabular-nums"
                    style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}
                  >
                    {masteredCount} of {totalChapters} mastered · {visitedCount} explored
                  </span>
                </div>
                <div className="home-progress-bar-track" aria-hidden="true">
                  <motion.div
                    className="home-progress-bar-fill"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.max(masteryPercent, visitedCount > 0 ? 4 : 0)}%`,
                    }}
                    transition={{ duration: 0.85, ease: APPLE_EASE }}
                  />
                </div>
              </div>

              {(masteredCount > 0 || visitedCount > 0) && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {!account && completedQuizzesCount > 0 && (
                    <button
                      type="button"
                      className="apple-pill-btn apple-pill-btn--primary"
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      onClick={() =>
                        openAuthModal({
                          mode: 'register',
                          reason: 'Save your completed chapter progress permanently to the cloud.',
                        })
                      }
                    >
                      <Cloud size={13} />
                      <span>Save Progress</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="apple-chip"
                    onClick={resetProgress}
                    title="Reset saved progress"
                  >
                    <RotateCcw size={13} />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </SpotlightSurface>
          </div>
        </div>
      </section>

      {/* 6-Card Apple Bento Curriculum Grid */}
      <SectionBand
        id="chapters"
        variant="gray"
        eyebrow="Curriculum"
        title="Choose a chapter to dive in."
        subtitle="Every topic has its own dedicated interactive studio, verified Oxford worked examples, live Q&A, and instant-feedback quiz."
      >
        <BentoGrid cols={3}>
          {CHAPTERS.map((ch, idx) => {
            const state = progress[ch.id];
            const mastered = state?.mastered;
            const bestPct = state?.bestPercent ?? 0;

            return (
              <SpotlightSurface
                key={ch.id}
                hoverLift
                initial={{ opacity: 0, y: 24, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.52, delay: idx * 0.05, ease: APPLE_EASE }}
                className="chapter-card-motion-wrap"
              >
                <Link
                  to={ch.slug}
                  className="chapter-card"
                  style={{ '--card-accent': ch.accent } as React.CSSProperties}
                >
                  <div className="chapter-card-top">
                    <span className="chapter-card-num">
                      Chapter {ch.number} · Book {ch.book}
                    </span>

                    {mastered ? (
                      <span className="chapter-card-status chapter-card-status--mastered">
                        <CheckCircle2 size={13} />
                        <span className="tabular-nums">Mastered {bestPct}%</span>
                      </span>
                    ) : bestPct > 0 ? (
                      <span className="chapter-card-status chapter-card-status--progress">
                        <span className="tabular-nums">Best {bestPct}%</span>
                      </span>
                    ) : state?.visited ? (
                      <span className="chapter-card-status chapter-card-status--progress">
                        In Progress
                      </span>
                    ) : (
                      <span className="chapter-card-status chapter-card-status--progress">
                        <Clock size={12} />
                        <span>{ch.estimatedMinutes}m</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="chapter-card-title">{ch.title}</h3>
                    <p className="chapter-card-desc" style={{ marginTop: 8 }}>
                      {ch.subtitle}
                    </p>
                  </div>

                  <div className="chapter-card-formula">
                    <MathFormula math={ch.heroFormula} display />
                  </div>

                  <div className="chapter-card-pills">
                    {ch.subtopics.map((topic) => (
                      <span key={topic} className="chapter-card-pill">
                        {topic}
                      </span>
                    ))}
                  </div>

                  <div className="chapter-card-foot">
                    <span>Open Chapter {ch.number}</span>
                    <ArrowRight size={16} />
                  </div>
                </Link>
              </SpotlightSurface>
            );
          })}
        </BentoGrid>
      </SectionBand>

      {/* 3-Pillar Apple Editorial Strip */}
      <SectionBand
        variant="white"
        align="center"
        eyebrow="Learning Method"
        title="Learn by seeing, doing, and mastering."
        subtitle="Built around how mathematical intuition actually forms—moving cleanly from visual experiments to exam-ready rigor."
      >
        <BentoGrid cols={3}>
          <BentoCard variant="tinted">
            <div
              className="pillar-icon"
              style={{ background: 'rgba(0, 113, 227, 0.12)', color: '#0071e3' }}
            >
              <Eye size={22} />
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                letterSpacing: '-0.02em',
                margin: '0 0 8px',
              }}
            >
              See the structure
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.9375rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.55,
              }}
            >
              Every chapter features bespoke interactive visual labs—from geometric
              proofs of identities to live Cartesian intersections and cumulative
              frequency curves.
            </p>
          </BentoCard>

          <BentoCard variant="tinted">
            <div
              className="pillar-icon"
              style={{ background: 'rgba(88, 86, 214, 0.12)', color: '#5856d6' }}
            >
              <Sliders size={22} />
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                letterSpacing: '-0.02em',
                margin: '0 0 8px',
              }}
            >
              Practice step by step
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.9375rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.55,
              }}
            >
              Reveal authentic Oxford class worksheet solutions one logical line at a
              time, test yourself with paired Instant Drills, and ask doubts directly
              to your teacher.
            </p>
          </BentoCard>

          <BentoCard variant="tinted">
            <div
              className="pillar-icon"
              style={{ background: 'rgba(30, 130, 76, 0.12)', color: '#1e824c' }}
            >
              <Award size={22} />
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                letterSpacing: '-0.02em',
                margin: '0 0 8px',
              }}
            >
              Track real mastery
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.9375rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.55,
              }}
            >
              Finish each chapter&apos;s practice quiz with 70% or higher to earn a
              mastery badge—synced to your teacher&apos;s analytics dashboard via
              Cloudflare D1.
            </p>
          </BentoCard>
        </BentoGrid>
      </SectionBand>

      {/* Clean Minimal Apple Footer */}
      <footer className="apple-footer">
        <div className="apple-container">
          <div className="apple-footer-inner">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={15} />
              <span>S2 Mathematics Interactive Learning Studio · HK Oxford Book 2A &amp; 2B</span>
            </div>
            <Link
              to="/teacher"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 500,
                color: 'var(--text-primary)',
              }}
            >
              <GraduationCap size={15} />
              <span>Teacher Studio</span>
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default HomePage;
