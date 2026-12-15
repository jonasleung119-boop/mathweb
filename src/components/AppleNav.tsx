import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Menu, X } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { useProgress } from '../lib/progress';

export const AppleNav: React.FC = () => {
  const { pathname } = useLocation();
  const { progress } = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="apple-nav">
        <div className="apple-nav-inner">
          <Link to="/" className="apple-nav-brand" aria-label="S2 Mathematics Home">
            <span className="apple-nav-logo" aria-hidden="true">
              ∑2
            </span>
            <span>S2 Mathematics</span>
          </Link>

          <nav className="apple-nav-links" aria-label="Primary navigation">
            <Link
              to="/"
              className={`apple-nav-link ${pathname === '/' ? 'is-active' : ''}`}
            >
              Overview
            </Link>
            {CHAPTERS.map((ch) => {
              const active = pathname === ch.slug;
              const mastered = progress[ch.id]?.mastered;
              return (
                <Link
                  key={ch.id}
                  to={ch.slug}
                  title={`Chapter ${ch.number}: ${ch.title}`}
                  className={`apple-nav-link ${active ? 'is-active' : ''}`}
                >
                  <span>Ch. {ch.number}</span>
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
      </header>

      {menuOpen && (
        <nav className="apple-nav-drawer" aria-label="Mobile navigation">
          <Link
            to="/"
            className={`apple-nav-drawer-link ${pathname === '/' ? 'is-active' : ''}`}
          >
            <span>Overview</span>
            <span className="apple-nav-drawer-meta">All 6 Chapters</span>
          </Link>
          {CHAPTERS.map((ch) => {
            const active = pathname === ch.slug;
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
        </nav>
      )}
    </>
  );
};
