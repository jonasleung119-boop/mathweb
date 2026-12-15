import React, { useCallback, useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'framer-motion';

export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const APPLE_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 34,
  mass: 0.9,
};

export const APPLE_SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 36,
  mass: 0.75,
};

/** Ultra-thin 2px Apple scroll reading progress bar pinned under sticky nav */
export const ScrollProgressBar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className={`apple-scroll-progress ${className}`.trim()}
      style={{ scaleX, transformOrigin: '0% 50%' }}
    />
  );
};

/** Smooth GPU-accelerated scroll reveal matching Apple product pages */
export interface ScrollRevealProps extends HTMLMotionProps<'div'> {
  delay?: number;
  y?: number;
  children: React.ReactNode;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  delay = 0,
  y = 22,
  className = '',
  children,
  ...rest
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.56, delay, ease: APPLE_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

/** Ambient floating radial light aura with gentle scroll parallax behind Apple heroes */
export const HeroParallaxAura: React.FC<{ variant?: 'home' | 'topic' }> = ({
  variant = 'topic',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const yOrb1 = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const yOrb2 = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);

  return (
    <div ref={ref} className={`hero-aura hero-aura--${variant}`} aria-hidden="true">
      <motion.div className="hero-aura-orb hero-aura-orb--1" style={{ y: yOrb1, opacity }} />
      <motion.div className="hero-aura-orb hero-aura-orb--2" style={{ y: yOrb2, opacity }} />
      <div className="hero-aura-grid" />
    </div>
  );
};

/** VisionOS/macOS cursor-tracking specular glass spotlight + spring micro-lift */
export interface SpotlightSurfaceProps extends HTMLMotionProps<'div'> {
  hoverLift?: boolean;
  children: React.ReactNode;
}

export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  hoverLift = true,
  className = '',
  children,
  onMouseMove,
  ...rest
}) => {
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      e.currentTarget.style.setProperty('--spot-x', `${x}px`);
      e.currentTarget.style.setProperty('--spot-y', `${y}px`);
      onMouseMove?.(e);
    },
    [onMouseMove]
  );

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      whileHover={hoverLift ? { y: -4 } : undefined}
      transition={APPLE_SPRING}
      className={`spotlight-surface ${className}`.trim()}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

/** Crisp Apple route transition wrapper */
export const PageTransition: React.FC<{ children: React.ReactNode; routeKey: string }> = ({
  children,
  routeKey,
}) => {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: APPLE_EASE }}
    >
      {children}
    </motion.div>
  );
};

/** Subtle Apple celebratory particle burst for correct quiz answers / mastery */
export const SuccessBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  const particles = [
    { x: -34, y: -24, color: '#30d158', delay: 0 },
    { x: 36, y: -22, color: '#0071e3', delay: 0.03 },
    { x: -24, y: 24, color: '#5856d6', delay: 0.05 },
    { x: 28, y: 26, color: '#ff9f0a', delay: 0.02 },
    { x: 0, y: -36, color: '#30d158', delay: 0.04 },
    { x: -42, y: 2, color: '#64d2ff', delay: 0.06 },
    { x: 42, y: 4, color: '#bf5af2', delay: 0.05 },
  ];

  return (
    <span className="success-burst" aria-hidden="true">
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="success-burst-dot"
          style={{ backgroundColor: p.color }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.15, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 0.65, delay: p.delay, ease: APPLE_EASE }}
        />
      ))}
    </span>
  );
};
