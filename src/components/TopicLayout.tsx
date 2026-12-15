import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ChapterId, getAdjacentChapters, getChapter } from '../data/chapters';
import { useProgress } from '../lib/progress';
import { MathFormula, RichMathText } from './MathFormula';
import { APPLE_EASE, HeroParallaxAura, SpotlightSurface } from './MotionPrimitives';
import { AnnouncementBanner } from './AnnouncementBanner';
import { ChapterDoubtBox } from './ChapterDoubtBox';

export interface TopicSectionLink {
  id: string;
  label: string;
}

export interface TopicLayoutProps {
  chapterId: ChapterId;
  eyebrow: string;
  title: string;
  subtitle: string;
  heroFormula: string;
  heroNote?: string;
  sections: TopicSectionLink[];
  quizSectionId?: string;
  children: React.ReactNode;
}

export const TopicLayout: React.FC<TopicLayoutProps> = ({
  chapterId,
  eyebrow,
  title,
  subtitle,
  heroFormula,
  heroNote,
  sections,
  quizSectionId,
  children,
}) => {
  const chapter = getChapter(chapterId);
  const { prev, next } = getAdjacentChapters(chapterId);
  const { markVisited, progress } = useProgress();
  const chapterProgress = progress[chapterId];
  const [activeSectionId, setActiveSectionId] = useState<string>('');

  useEffect(() => {
    markVisited(chapterId);
    document.title = `Ch. ${chapter.number}: ${title} — S2 Mathematics`;
  }, [chapterId, chapter.number, title, markVisited]);

  const resolvedQuizId =
    quizSectionId ??
    sections.find((s) => /quiz/i.test(s.id) || /quiz/i.test(s.label))?.id ??
    'quiz';

  const navSections = sections.filter((s) => s.id !== resolvedQuizId);

  // Live Scrollspy for sticky chapter sub-nav
  useEffect(() => {
    const ids = [...navSections.map((s) => s.id), resolvedQuizId, 'qa-box'];
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapterId, navSections.length, resolvedQuizId]);

  const scopeStyle = {
    '--chapter-accent': chapter.accent,
    '--chapter-accent-soft': chapter.accentSoft,
    '--chapter-accent-dark': chapter.accentDark,
  } as React.CSSProperties;

  return (
    <div className="topic-scope" style={scopeStyle}>
      {/* Sticky 52px Apple Product Sub-Nav */}
      <div className="topic-subnav">
        <div className="topic-subnav-inner">
          <div className="topic-subnav-title">
            <span className="topic-subnav-accent-dot" aria-hidden="true" />
            <span>
              Ch. {chapter.number} · {chapter.shortTitle}
            </span>
          </div>

          <div className="topic-subnav-right">
            <nav className="topic-subnav-links" aria-label="Chapter sections">
              {navSections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className={`topic-subnav-link ${
                    activeSectionId === sec.id ? 'is-current-section' : ''
                  }`}
                >
                  {sec.label}
                </a>
              ))}
              <a
                href="#qa-box"
                className={`topic-subnav-link ${
                  activeSectionId === 'qa-box' ? 'is-current-section' : ''
                }`}
              >
                Q&amp;A
              </a>
            </nav>

            <a href={`#${resolvedQuizId}`} className="topic-subnav-cta">
              Practice Quiz
            </a>
          </div>
        </div>
      </div>

      {/* Active Class Announcements */}
      <AnnouncementBanner chapterId={chapterId} />

      {/* Apple Editorial Hero with Parallax Aura */}
      <section className="topic-hero">
        <HeroParallaxAura variant="topic" />
        <div className="apple-container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="topic-hero-inner">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: APPLE_EASE }}
              className="topic-hero-eyebrow"
            >
              <span>{eyebrow}</span>
              {chapterProgress?.mastered && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    marginLeft: 6,
                    color: '#1d8348',
                  }}
                >
                  · <CheckCircle2 size={14} /> Mastered ({chapterProgress.bestPercent}%)
                </span>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.06, ease: APPLE_EASE }}
              className="topic-hero-title"
            >
              {title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.12, ease: APPLE_EASE }}
              className="topic-hero-subtitle"
            >
              {subtitle}
            </motion.p>

            <SpotlightSurface
              hoverLift={false}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.62, delay: 0.18, ease: APPLE_EASE }}
              className="topic-hero-formula-card"
            >
              <div className="topic-hero-formula">
                <MathFormula math={heroFormula} display />
              </div>
              {heroNote && (
                <p className="topic-hero-note">
                  <RichMathText text={heroNote} />
                </p>
              )}
            </SpotlightSurface>
          </div>
        </div>
      </section>

      {/* Main Chapter Bands */}
      <main>{children}</main>

      {/* Student Q&A Doubt Box */}
      <ChapterDoubtBox chapterId={chapterId} />

      {/* Bottom Chapter Pager */}
      <aside className="chapter-pager" aria-label="Chapter navigation">
        <div className="apple-container">
          <div className="chapter-pager-grid">
            {prev ? (
              <Link to={prev.slug} className="chapter-pager-card">
                <div>
                  <div className="chapter-pager-label">Previous Chapter</div>
                  <div className="chapter-pager-title">
                    Ch. {prev.number}: {prev.shortTitle}
                  </div>
                </div>
                <ArrowLeft size={18} color={prev.accent} />
              </Link>
            ) : (
              <Link to="/" className="chapter-pager-card">
                <div>
                  <div className="chapter-pager-label">Back to Start</div>
                  <div className="chapter-pager-title">All S2 Chapters Overview</div>
                </div>
                <ArrowLeft size={18} />
              </Link>
            )}

            {next ? (
              <Link
                to={next.slug}
                className="chapter-pager-card chapter-pager-card--next"
              >
                <div>
                  <div className="chapter-pager-label">Next Chapter</div>
                  <div className="chapter-pager-title">
                    Ch. {next.number}: {next.shortTitle}
                  </div>
                </div>
                <ArrowRight size={18} color={next.accent} />
              </Link>
            ) : (
              <Link
                to="/"
                className="chapter-pager-card chapter-pager-card--next"
              >
                <div>
                  <div className="chapter-pager-label">Curriculum Complete</div>
                  <div className="chapter-pager-title">Return to Overview</div>
                </div>
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
