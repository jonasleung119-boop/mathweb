import { CHAPTERS, ChapterId } from '../data/chapters';

export interface StudentProfile {
  id: string;
  name: string;
  className: string;
  classNo?: number | null;
}

export interface QuizAnswerDetail {
  questionId: string;
  prompt: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface AnnouncementItem {
  id: number;
  title: string;
  body: string;
  chapterId?: string | null;
  priority: 'info' | 'reminder' | 'exam';
  active: boolean;
  createdAt: string;
}

export interface DoubtItem {
  id: number;
  chapterId: string;
  displayName?: string;
  studentName?: string;
  className: string;
  isAnonymous: boolean;
  question: string;
  teacherReply: string | null;
  repliedAt: string | null;
  pinned: boolean;
  createdAt: string;
}

export interface CustomQuestionItem {
  id: string;
  chapterId: ChapterId;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  isTeacherExtra?: boolean;
  active?: boolean;
  createdAt?: string;
}

export interface TeacherOverviewData {
  summary: {
    totalStudents: number;
    totalAttempts: number;
    avgPercent: number;
    openDoubts: number;
    customQuestions: number;
  };
  chapterBreakdown: Array<{
    chapterId: ChapterId;
    attempts: number;
    avgPercent: number;
    masteredStudents: number;
  }>;
  roster: Array<{
    id: string;
    name: string;
    className: string;
    classNo: number | null;
    lastSeenAt: string;
    chapters: Record<string, { bestPercent: number; attempts: number }>;
    masteredCount: number;
  }>;
  hardestQuestions: Array<{
    chapterId: string;
    questionId: string;
    prompt: string;
    totalAnswers: number;
    correctAnswers: number;
    accuracyPercent: number;
  }>;
  recentAttempts: Array<{
    id: number;
    studentName: string;
    className: string;
    chapterId: string;
    score: number;
    total: number;
    percent: number;
    createdAt: string;
  }>;
}

// Storage keys
const STUDENT_KEY = 's2math_student_profile_v1';
const API_URL_KEY = 's2math_api_url_v1';
const TEACHER_TOKEN_KEY = 's2math_teacher_token_v1';
const LOCAL_BACKEND_KEY = 's2math_local_backend_store_v1';

// Default API URL resolution
export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const override = window.localStorage.getItem(API_URL_KEY)?.trim();
    if (override) return override.replace(/\/+$/, '');
  }
  const envUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');

  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return 'http://127.0.0.1:8787';
  }
  return 'https://math-api.jonasleung119.dev';
}

export function setApiBaseUrlOverride(url: string) {
  if (typeof window === 'undefined') return;
  const cleaned = url.trim().replace(/\/+$/, '');
  if (!cleaned) {
    window.localStorage.removeItem(API_URL_KEY);
  } else {
    window.localStorage.setItem(API_URL_KEY, cleaned);
  }
  cachedHealth = null;
}

// Student Profile Persistence
const studentListeners = new Set<() => void>();

export function getStudentProfile(): StudentProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentProfile;
    if (parsed && parsed.name && parsed.className) return parsed;
  } catch {
    // ignore
  }
  return null;
}

export function subscribeStudentProfile(fn: () => void): () => void {
  studentListeners.add(fn);
  return () => studentListeners.delete(fn);
}

function notifyStudentListeners() {
  studentListeners.forEach((fn) => fn());
}

export function clearStudentProfile() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STUDENT_KEY);
  notifyStudentListeners();
}

// Teacher Token Persistence
export function getTeacherToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(TEACHER_TOKEN_KEY);
}

export function setTeacherToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (!token) {
    window.sessionStorage.removeItem(TEACHER_TOKEN_KEY);
  } else {
    window.sessionStorage.setItem(TEACHER_TOKEN_KEY, token);
  }
}

// Backend Health Detection (cached for 20s)
let cachedHealth: { online: boolean; checkedAt: number; url: string } | null = null;

export async function checkBackendOnline(force = false): Promise<{ online: boolean; url: string }> {
  const url = getApiBaseUrl();
  if (!url) return { online: false, url: '' };
  if (!force && cachedHealth && cachedHealth.url === url && Date.now() - cachedHealth.checkedAt < 20000) {
    return { online: cachedHealth.online, url };
  }
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2200);
    const res = await fetch(`${url}/api/health`, { signal: controller.signal });
    window.clearTimeout(timer);
    const ok = res.ok;
    cachedHealth = { online: ok, checkedAt: Date.now(), url };
    return { online: ok, url };
  } catch {
    cachedHealth = { online: false, checkedAt: Date.now(), url };
    return { online: false, url };
  }
}

async function apiFetch<T>(
  path: string,
  options?: RequestInit & { teacherAuth?: boolean }
): Promise<T> {
  const base = getApiBaseUrl();
  if (!base) throw new Error('NO_BACKEND');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (options?.teacherAuth) {
    const token = getTeacherToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Local Fallback Store (seamless full experience when running static on GH Pages)
// ---------------------------------------------------------------------------

interface LocalBackendStore {
  students: StudentProfile[];
  attempts: Array<{
    id: number;
    studentId: string;
    studentName: string;
    className: string;
    chapterId: ChapterId;
    score: number;
    total: number;
    percent: number;
    answers: QuizAnswerDetail[];
    createdAt: string;
  }>;
  doubts: DoubtItem[];
  announcements: AnnouncementItem[];
  customQuestions: CustomQuestionItem[];
  nextId: number;
}

function createSeedLocalStore(): LocalBackendStore {
  return {
    students: [],
    attempts: [],
    doubts: [
      {
        id: 1,
        chapterId: 'ch3',
        displayName: 'Anonymous Student',
        studentName: 'Demo Student',
        className: '2A',
        isAnonymous: true,
        question: 'Why is $(a + b)^2$ not equal to $a^2 + b^2$?',
        teacherReply:
          'Expand $(a+b)(a+b)$ using the distributive law: $a^2 + ab + ba + b^2 = a^2 + 2ab + b^2$. Try the Geometric Area Lab above — the two $ab$ rectangles show exactly what gets missed!',
        repliedAt: new Date().toISOString(),
        pinned: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        chapterId: 'ch5',
        displayName: 'Chloe Wong',
        studentName: 'Chloe Wong',
        className: '2B',
        isAnonymous: false,
        question: 'When should I choose Substitution instead of Elimination?',
        teacherReply:
          'Use Substitution when one unknown already has coefficient $1$ or $-1$ (like $y = 2x - 3$). Use Elimination when both equations are aligned in $ax + by = c$ form.',
        repliedAt: new Date().toISOString(),
        pinned: true,
        createdAt: new Date().toISOString(),
      },
    ],
    announcements: [
      {
        id: 1,
        title: 'S2 Revision Focus · Chapters 2–8',
        body: 'Complete all six chapter quizzes with 70%+ mastery before the Uniform Test. Use the Q&A Doubt Box at the bottom of any chapter if you get stuck!',
        chapterId: null,
        priority: 'info',
        active: true,
        createdAt: new Date().toISOString(),
      },
    ],
    customQuestions: [],
    nextId: 10,
  };
}

function loadLocalStore(): LocalBackendStore {
  if (typeof window === 'undefined') return createSeedLocalStore();
  try {
    const raw = window.localStorage.getItem(LOCAL_BACKEND_KEY);
    if (!raw) {
      const seed = createSeedLocalStore();
      window.localStorage.setItem(LOCAL_BACKEND_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as LocalBackendStore;
  } catch {
    return createSeedLocalStore();
  }
}

function saveLocalStore(store: LocalBackendStore) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_BACKEND_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// Unified Public & Student API Methods
// ---------------------------------------------------------------------------

export async function saveStudentProfile(input: {
  name: string;
  className: string;
  classNo?: number | null;
}): Promise<StudentProfile> {
  const existing = getStudentProfile();
  const profile: StudentProfile = {
    id: existing?.id || `stu-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`,
    name: input.name.trim(),
    className: input.className.trim().toUpperCase(),
    classNo: input.classNo ?? null,
  };

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STUDENT_KEY, JSON.stringify(profile));
    notifyStudentListeners();
  }

  const { online } = await checkBackendOnline();
  if (online) {
    try {
      const res = await apiFetch<{ student: StudentProfile }>('/api/student/profile', {
        method: 'POST',
        body: JSON.stringify(profile),
      });
      if (res.student) {
        window.localStorage.setItem(STUDENT_KEY, JSON.stringify(res.student));
        notifyStudentListeners();
        return res.student;
      }
    } catch {
      // fall through to local store
    }
  }

  const store = loadLocalStore();
  const idx = store.students.findIndex((s) => s.id === profile.id);
  if (idx >= 0) store.students[idx] = profile;
  else store.students.push(profile);
  saveLocalStore(store);
  return profile;
}

export async function submitQuizAttempt(payload: {
  chapterId: ChapterId;
  score: number;
  total: number;
  answers: QuizAnswerDetail[];
}): Promise<{ synced: boolean }> {
  const profile = getStudentProfile();
  const studentId = profile?.id || 'local-student';
  const studentName = profile?.name || 'Guest Student';
  const className = profile?.className || '2A';
  const percent = Math.round((payload.score / Math.max(1, payload.total)) * 100);

  // Always save locally as well for offline demo resilience
  const store = loadLocalStore();
  if (profile && !store.students.some((s) => s.id === profile.id)) {
    store.students.push(profile);
  }
  store.attempts.unshift({
    id: store.nextId++,
    studentId,
    studentName,
    className,
    chapterId: payload.chapterId,
    score: payload.score,
    total: payload.total,
    percent,
    answers: payload.answers,
    createdAt: new Date().toISOString(),
  });
  saveLocalStore(store);

  const { online } = await checkBackendOnline();
  if (online) {
    try {
      await apiFetch('/api/attempts', {
        method: 'POST',
        body: JSON.stringify({
          studentId,
          studentName,
          className,
          chapterId: payload.chapterId,
          score: payload.score,
          total: payload.total,
          answers: payload.answers,
        }),
      });
      return { synced: true };
    } catch {
      return { synced: false };
    }
  }
  return { synced: false };
}

export async function fetchAnnouncements(chapterId?: ChapterId): Promise<AnnouncementItem[]> {
  const { online } = await checkBackendOnline();
  if (online) {
    try {
      const qs = chapterId ? `?chapter=${chapterId}` : '';
      const data = await apiFetch<{ announcements: AnnouncementItem[] }>(`/api/announcements${qs}`);
      return data.announcements;
    } catch {
      // fallback
    }
  }
  const store = loadLocalStore();
  return store.announcements.filter(
    (a) => a.active && (!chapterId || !a.chapterId || a.chapterId === chapterId)
  );
}

export async function fetchChapterCustomQuestions(chapterId: ChapterId): Promise<CustomQuestionItem[]> {
  const { online } = await checkBackendOnline();
  if (online) {
    try {
      const data = await apiFetch<{ questions: CustomQuestionItem[] }>(`/api/questions/${chapterId}`);
      return data.questions;
    } catch {
      // fallback
    }
  }
  const store = loadLocalStore();
  return store.customQuestions
    .filter((q) => q.chapterId === chapterId && q.active !== false)
    .map((q) => ({ ...q, isTeacherExtra: true }));
}

export async function fetchChapterDoubts(chapterId: ChapterId): Promise<DoubtItem[]> {
  const { online } = await checkBackendOnline();
  if (online) {
    try {
      const data = await apiFetch<{ doubts: DoubtItem[] }>(`/api/doubts?chapter=${chapterId}`);
      return data.doubts;
    } catch {
      // fallback
    }
  }
  const store = loadLocalStore();
  return store.doubts
    .filter((d) => d.chapterId === chapterId)
    .map((d) => ({
      ...d,
      displayName: d.isAnonymous ? 'Anonymous Student' : d.studentName || d.displayName || 'Student',
    }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id);
}

export async function submitDoubt(payload: {
  chapterId: ChapterId;
  question: string;
  isAnonymous: boolean;
  studentName?: string;
  className?: string;
}): Promise<{ doubt: DoubtItem; synced: boolean }> {
  const profile = getStudentProfile();
  const studentName = (payload.studentName || profile?.name || 'Student').trim();
  const className = (payload.className || profile?.className || '').trim().toUpperCase();

  const { online } = await checkBackendOnline();
  if (online) {
    try {
      const res = await apiFetch<{ doubt: DoubtItem }>('/api/doubts', {
        method: 'POST',
        body: JSON.stringify({
          chapterId: payload.chapterId,
          question: payload.question,
          isAnonymous: payload.isAnonymous,
          studentName,
          className,
        }),
      });
      return { doubt: res.doubt, synced: true };
    } catch {
      // fallback
    }
  }

  const store = loadLocalStore();
  const item: DoubtItem = {
    id: store.nextId++,
    chapterId: payload.chapterId,
    studentName,
    displayName: payload.isAnonymous ? 'Anonymous Student' : studentName,
    className,
    isAnonymous: payload.isAnonymous,
    question: payload.question.trim(),
    teacherReply: null,
    repliedAt: null,
    pinned: false,
    createdAt: new Date().toISOString(),
  };
  store.doubts.unshift(item);
  saveLocalStore(store);
  return { doubt: item, synced: false };
}

// ---------------------------------------------------------------------------
// Teacher Portal API Methods (with seamless local fallback when static)
// ---------------------------------------------------------------------------

export async function teacherLogin(passcode: string): Promise<{ ok: boolean; mode: 'cloud' | 'local'; error?: string }> {
  const { online } = await checkBackendOnline(true);
  if (online) {
    try {
      const res = await apiFetch<{ ok: boolean; token: string }>('/api/teacher/login', {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      setTeacherToken(res.token);
      return { ok: true, mode: 'cloud' };
    } catch (err) {
      return { ok: false, mode: 'cloud', error: err instanceof Error ? err.message : 'Login failed' };
    }
  }

  if (passcode.trim() === 'math2026') {
    setTeacherToken('local-demo-teacher-token');
    return { ok: true, mode: 'local' };
  }
  return {
    ok: false,
    mode: 'local',
    error: 'Incorrect passcode (Local Preview Mode uses "math2026").',
  };
}

export async function fetchTeacherOverview(): Promise<TeacherOverviewData> {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    return apiFetch<TeacherOverviewData>('/api/teacher/overview', { teacherAuth: true });
  }

  const store = loadLocalStore();
  const rosterMap = new Map<string, TeacherOverviewData['roster'][number]>();
  for (const s of store.students) {
    rosterMap.set(s.id, {
      id: s.id,
      name: s.name,
      className: s.className,
      classNo: s.classNo ?? null,
      lastSeenAt: new Date().toISOString(),
      chapters: {},
      masteredCount: 0,
    });
  }
  for (const a of store.attempts) {
    let entry = rosterMap.get(a.studentId);
    if (!entry) {
      entry = {
        id: a.studentId,
        name: a.studentName,
        className: a.className,
        classNo: null,
        lastSeenAt: a.createdAt,
        chapters: {},
        masteredCount: 0,
      };
      rosterMap.set(a.studentId, entry);
    }
    const prev = entry.chapters[a.chapterId];
    entry.chapters[a.chapterId] = {
      bestPercent: Math.max(prev?.bestPercent ?? 0, a.percent),
      attempts: (prev?.attempts ?? 0) + 1,
    };
  }
  for (const entry of rosterMap.values()) {
    entry.masteredCount = Object.values(entry.chapters).filter((c) => c.bestPercent >= 70).length;
  }

  const chapterBreakdown = CHAPTERS.map((ch) => {
    const chAttempts = store.attempts.filter((a) => a.chapterId === ch.id);
    const avg = chAttempts.length
      ? Math.round((chAttempts.reduce((s, x) => s + x.percent, 0) / chAttempts.length) * 10) / 10
      : 0;
    const masteredStudents = new Set(chAttempts.filter((a) => a.percent >= 70).map((a) => a.studentId)).size;
    return {
      chapterId: ch.id,
      attempts: chAttempts.length,
      avgPercent: avg,
      masteredStudents,
    };
  });

  // Question stats
  const qMap = new Map<string, { chapterId: string; questionId: string; prompt: string; total: number; correct: number }>();
  for (const a of store.attempts) {
    for (const ans of a.answers || []) {
      const key = `${a.chapterId}:${ans.questionId}`;
      const existing = qMap.get(key) || {
        chapterId: a.chapterId,
        questionId: ans.questionId,
        prompt: ans.prompt,
        total: 0,
        correct: 0,
      };
      existing.total += 1;
      if (ans.isCorrect) existing.correct += 1;
      qMap.set(key, existing);
    }
  }
  const hardestQuestions = Array.from(qMap.values())
    .map((q) => ({
      chapterId: q.chapterId,
      questionId: q.questionId,
      prompt: q.prompt,
      totalAnswers: q.total,
      correctAnswers: q.correct,
      accuracyPercent: Math.round((q.correct / q.total) * 1000) / 10,
    }))
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent || b.totalAnswers - a.totalAnswers)
    .slice(0, 12);

  const totalAttempts = store.attempts.length;
  const avgPercent = totalAttempts
    ? Math.round(store.attempts.reduce((s, x) => s + x.percent, 0) / totalAttempts)
    : 0;

  return {
    summary: {
      totalStudents: rosterMap.size,
      totalAttempts,
      avgPercent,
      openDoubts: store.doubts.filter((d) => !d.teacherReply).length,
      customQuestions: store.customQuestions.filter((q) => q.active !== false).length,
    },
    chapterBreakdown,
    roster: Array.from(rosterMap.values()),
    hardestQuestions,
    recentAttempts: store.attempts.slice(0, 20),
  };
}

export async function downloadTeacherCsv(overview: TeacherOverviewData) {
  const { online } = await checkBackendOnline();
  const base = getApiBaseUrl();
  const token = getTeacherToken();
  if (online && base && token && token !== 'local-demo-teacher-token') {
    const res = await fetch(`${base}/api/teacher/export.csv`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const blob = await res.blob();
      triggerDownload(blob, 's2-math-mastery.csv');
      return;
    }
  }

  // Generate CSV locally from overview
  const esc = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = ['Student Name', 'Class', 'Ch.2 (%)', 'Ch.3 (%)', 'Ch.4 (%)', 'Ch.5 (%)', 'Ch.7 (%)', 'Ch.8 (%)', 'Mastered'];
  const lines = [header.map(esc).join(',')];
  for (const s of overview.roster) {
    lines.push(
      [
        s.name,
        s.className,
        ...CHAPTERS.map((c) => (s.chapters[c.id] ? s.chapters[c.id].bestPercent : '')),
        `${s.masteredCount}/6`,
      ]
        .map(esc)
        .join(',')
    );
  }
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, 's2-math-mastery.csv');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function fetchTeacherDoubts(): Promise<DoubtItem[]> {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    const res = await apiFetch<{ doubts: DoubtItem[] }>('/api/teacher/doubts', { teacherAuth: true });
    return res.doubts;
  }
  return loadLocalStore().doubts;
}

export async function updateTeacherDoubt(id: number, patch: { teacherReply?: string; pinned?: boolean }) {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    await apiFetch(`/api/teacher/doubts/${id}`, {
      method: 'PATCH',
      teacherAuth: true,
      body: JSON.stringify(patch),
    });
    return;
  }
  const store = loadLocalStore();
  const target = store.doubts.find((d) => d.id === id);
  if (target) {
    if (patch.teacherReply !== undefined) {
      target.teacherReply = patch.teacherReply.trim() || null;
      target.repliedAt = target.teacherReply ? new Date().toISOString() : null;
    }
    if (patch.pinned !== undefined) target.pinned = patch.pinned;
    saveLocalStore(store);
  }
}

export async function deleteTeacherDoubt(id: number) {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    await apiFetch(`/api/teacher/doubts/${id}`, { method: 'DELETE', teacherAuth: true });
    return;
  }
  const store = loadLocalStore();
  store.doubts = store.doubts.filter((d) => d.id !== id);
  saveLocalStore(store);
}

export async function fetchTeacherAnnouncements(): Promise<AnnouncementItem[]> {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    const res = await apiFetch<{ announcements: AnnouncementItem[] }>('/api/teacher/announcements', {
      teacherAuth: true,
    });
    return res.announcements;
  }
  return loadLocalStore().announcements;
}

export async function createTeacherAnnouncement(input: {
  title: string;
  body: string;
  chapterId: string | null;
  priority: 'info' | 'reminder' | 'exam';
}) {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    await apiFetch('/api/teacher/announcements', {
      method: 'POST',
      teacherAuth: true,
      body: JSON.stringify(input),
    });
    return;
  }
  const store = loadLocalStore();
  store.announcements.unshift({
    id: store.nextId++,
    title: input.title.trim(),
    body: input.body.trim(),
    chapterId: input.chapterId || null,
    priority: input.priority,
    active: true,
    createdAt: new Date().toISOString(),
  });
  saveLocalStore(store);
}

export async function toggleTeacherAnnouncement(id: number, active: boolean) {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    await apiFetch(`/api/teacher/announcements/${id}`, {
      method: 'PATCH',
      teacherAuth: true,
      body: JSON.stringify({ active }),
    });
    return;
  }
  const store = loadLocalStore();
  const item = store.announcements.find((a) => a.id === id);
  if (item) {
    item.active = active;
    saveLocalStore(store);
  }
}

export async function deleteTeacherAnnouncement(id: number) {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    await apiFetch(`/api/teacher/announcements/${id}`, { method: 'DELETE', teacherAuth: true });
    return;
  }
  const store = loadLocalStore();
  store.announcements = store.announcements.filter((a) => a.id !== id);
  saveLocalStore(store);
}

export async function fetchTeacherQuestions(): Promise<CustomQuestionItem[]> {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    const res = await apiFetch<{ questions: CustomQuestionItem[] }>('/api/teacher/questions', {
      teacherAuth: true,
    });
    return res.questions;
  }
  return loadLocalStore().customQuestions;
}

export async function createTeacherQuestion(input: {
  chapterId: ChapterId;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}) {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    await apiFetch('/api/teacher/questions', {
      method: 'POST',
      teacherAuth: true,
      body: JSON.stringify(input),
    });
    return;
  }
  const store = loadLocalStore();
  store.customQuestions.unshift({
    id: `extra-${input.chapterId}-${store.nextId++}`,
    chapterId: input.chapterId,
    prompt: input.prompt.trim(),
    options: input.options.map((o) => o.trim()),
    correctIndex: input.correctIndex,
    hint: input.hint.trim(),
    explanation: input.explanation.trim(),
    active: true,
    isTeacherExtra: true,
    createdAt: new Date().toISOString(),
  });
  saveLocalStore(store);
}

export async function deleteTeacherQuestion(id: string) {
  const { online } = await checkBackendOnline();
  if (online && getTeacherToken() !== 'local-demo-teacher-token') {
    await apiFetch(`/api/teacher/questions/${id}`, { method: 'DELETE', teacherAuth: true });
    return;
  }
  const store = loadLocalStore();
  store.customQuestions = store.customQuestions.filter((q) => q.id !== id);
  saveLocalStore(store);
}
