import { useCallback, useEffect, useState } from 'react';
import { CHAPTERS, ChapterId } from '../data/chapters';
import { ChapterProgressPayload, getStudentToken, syncProgressToCloud } from './api';

export interface ChapterProgress {
  visited: boolean;
  bestScore: number;
  totalQuestions: number;
  bestPercent: number;
  mastered: boolean;
  attempts: number;
  lastUpdated?: string;
}

export type ProgressState = Record<ChapterId, ChapterProgress>;

const STORAGE_KEY = 's2math_progress_v1';
const MASTERY_THRESHOLD = 70;

function createEmptyEntry(): ChapterProgress {
  return {
    visited: false,
    bestScore: 0,
    totalQuestions: 0,
    bestPercent: 0,
    mastered: false,
    attempts: 0,
  };
}

function createInitialState(): ProgressState {
  const base = {} as ProgressState;
  for (const ch of CHAPTERS) {
    base[ch.id] = createEmptyEntry();
  }
  return base;
}

function loadProgress(): ProgressState {
  const initial = createInitialState();
  if (typeof window === 'undefined') return initial;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    for (const ch of CHAPTERS) {
      const saved = parsed[ch.id];
      if (saved && typeof saved === 'object') {
        initial[ch.id] = {
          visited: Boolean(saved.visited),
          bestScore: Number(saved.bestScore) || 0,
          totalQuestions: Number(saved.totalQuestions) || 0,
          bestPercent: Number(saved.bestPercent) || 0,
          mastered: Boolean(saved.mastered),
          attempts: Number(saved.attempts) || 0,
          lastUpdated: saved.lastUpdated,
        };
      }
    }
  } catch {
    // Ignore corrupt storage
  }
  return initial;
}

const listeners = new Set<() => void>();
let currentStore: ProgressState = loadProgress();

function persistAndNotify(next: ProgressState) {
  currentStore = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota/private mode errors
  }
  listeners.forEach((fn) => fn());
}

export function getProgressSnapshot(): ProgressState {
  return currentStore;
}

export function hydrateCloudProgress(
  cloudMap: Record<string, ChapterProgressPayload> | undefined
) {
  if (!cloudMap) return;
  const next = createInitialState();
  for (const ch of CHAPTERS) {
    const cloud = cloudMap[ch.id];
    if (cloud) {
      next[ch.id] = {
        visited: Boolean(cloud.visited),
        bestScore: Number(cloud.bestScore) || 0,
        totalQuestions: Number(cloud.totalQuestions) || 0,
        bestPercent: Number(cloud.bestPercent) || 0,
        mastered: Boolean(cloud.mastered) || Number(cloud.bestPercent) >= MASTERY_THRESHOLD,
        attempts: Number(cloud.attempts) || 0,
        lastUpdated: cloud.lastUpdated,
      };
    }
  }
  persistAndNotify(next);
}

export function markChapterVisited(id: ChapterId) {
  const existing = currentStore[id];
  if (existing?.visited) return;
  const updated: ProgressState = {
    ...currentStore,
    [id]: {
      ...existing,
      visited: true,
      lastUpdated: new Date().toISOString(),
    },
  };
  persistAndNotify(updated);
  if (getStudentToken()) {
    syncProgressToCloud({ [id]: updated[id] }).catch(() => {});
  }
}

export function recordChapterQuizResult(
  id: ChapterId,
  score: number,
  total: number
) {
  const existing = currentStore[id] ?? createEmptyEntry();
  const safeTotal = Math.max(1, total);
  const percent = Math.round((score / safeTotal) * 100);
  const isNewBest = percent >= existing.bestPercent;
  const bestPercent = Math.max(existing.bestPercent, percent);
  const bestScore = isNewBest ? score : existing.bestScore;
  const totalQuestions = isNewBest ? safeTotal : existing.totalQuestions || safeTotal;

  const updated: ProgressState = {
    ...currentStore,
    [id]: {
      visited: true,
      bestScore,
      totalQuestions,
      bestPercent,
      mastered: bestPercent >= MASTERY_THRESHOLD,
      attempts: existing.attempts + 1,
      lastUpdated: new Date().toISOString(),
    },
  };
  persistAndNotify(updated);
  if (getStudentToken()) {
    syncProgressToCloud({ [id]: updated[id] }).catch(() => {});
  }
}

export function resetAllProgress() {
  persistAndNotify(createInitialState());
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => currentStore);

  useEffect(() => {
    const sync = () => setProgress(currentStore);
    listeners.add(sync);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        currentStore = loadProgress();
        setProgress(currentStore);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const markVisited = useCallback((id: ChapterId) => {
    markChapterVisited(id);
  }, []);

  const recordQuizResult = useCallback(
    (id: ChapterId, score: number, total: number) => {
      recordChapterQuizResult(id, score, total);
    },
    []
  );

  const resetProgress = useCallback(() => {
    resetAllProgress();
  }, []);

  const totalChapters = CHAPTERS.length;
  const masteredCount = CHAPTERS.filter((c) => progress[c.id]?.mastered).length;
  const visitedCount = CHAPTERS.filter((c) => progress[c.id]?.visited).length;
  const completedQuizzesCount = CHAPTERS.filter((c) => (progress[c.id]?.attempts ?? 0) > 0).length;
  const masteryPercent = Math.round((masteredCount / totalChapters) * 100);

  return {
    progress,
    markVisited,
    recordQuizResult,
    resetProgress,
    totalChapters,
    masteredCount,
    visitedCount,
    completedQuizzesCount,
    masteryPercent,
  };
}
