import { ChapterId } from '../data/chapters';

export interface StudentAccount {
  id: string;
  username: string;
  name: string;
  className: string;
  classNo?: number | null;
}

export interface ChapterProgressPayload {
  visited: boolean;
  bestScore: number;
  totalQuestions: number;
  bestPercent: number;
  mastered: boolean;
  attempts: number;
  lastUpdated?: string;
}

export interface QuizAnswerDetail {
  questionId: string;
  prompt: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface PendingQuizAttempt {
  chapterId: ChapterId;
  score: number;
  total: number;
  answers: QuizAnswerDetail[];
  createdAt: string;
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
    username?: string;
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

export interface AuthModalRequest {
  mode?: 'login' | 'register';
  reason?: string;
}

// Storage keys
const STUDENT_USER_KEY = 's2math_student_user_v2';
const STUDENT_TOKEN_KEY = 's2math_student_token_v2';
const PENDING_ATTEMPTS_KEY = 's2math_pending_attempts_v2';
const TEACHER_TOKEN_KEY = 's2math_teacher_token_v2';

export function getApiBaseUrl(): string {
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

// ---------------------------------------------------------------------------
// Auth Modal Global Trigger & Student Account Listeners
// ---------------------------------------------------------------------------

const studentListeners = new Set<() => void>();
const modalListeners = new Set<(req: AuthModalRequest) => void>();

export function subscribeStudentAccount(fn: () => void): () => void {
  studentListeners.add(fn);
  return () => studentListeners.delete(fn);
}

function notifyStudentListeners() {
  studentListeners.forEach((fn) => fn());
}

export function subscribeAuthModal(fn: (req: AuthModalRequest) => void): () => void {
  modalListeners.add(fn);
  return () => modalListeners.delete(fn);
}

export function openAuthModal(req: AuthModalRequest = {}) {
  modalListeners.forEach((fn) => fn(req));
}

export function getStudentToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STUDENT_TOKEN_KEY);
}

export function getStudentAccount(): StudentAccount | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentAccount;
    if (parsed && parsed.id && parsed.username && parsed.name) return parsed;
  } catch {
    // ignore
  }
  return null;
}

function saveStudentSession(token: string, user: StudentAccount) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STUDENT_TOKEN_KEY, token);
  window.localStorage.setItem(STUDENT_USER_KEY, JSON.stringify(user));
  notifyStudentListeners();
}

export function logoutStudent() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STUDENT_TOKEN_KEY);
  window.localStorage.removeItem(STUDENT_USER_KEY);
  notifyStudentListeners();
}

// Pending guest quiz attempts (buffered until the student chooses to save progress)
export function getPendingAttempts(): PendingQuizAttempt[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PENDING_ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingQuizAttempt[]) : [];
  } catch {
    return [];
  }
}

export function queuePendingAttempt(attempt: Omit<PendingQuizAttempt, 'createdAt'>) {
  if (typeof window === 'undefined') return;
  const list = getPendingAttempts();
  list.push({ ...attempt, createdAt: new Date().toISOString() });
  try {
    window.localStorage.setItem(PENDING_ATTEMPTS_KEY, JSON.stringify(list.slice(-20)));
  } catch {
    // ignore
  }
}

export function clearPendingAttempts() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(PENDING_ATTEMPTS_KEY);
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

const FALLBACK_WORKER_URL = 'https://mathweb-api.jonasleung119.workers.dev';
let activeBaseOverride: string | null = null;

async function apiFetch<T>(
  path: string,
  options?: RequestInit & { auth?: 'student' | 'teacher' }
): Promise<T> {
  const primary = activeBaseOverride || getApiBaseUrl();
  const candidates =
    primary && primary !== FALLBACK_WORKER_URL && !primary.includes('127.0.0.1') && !primary.includes('localhost')
      ? [primary, FALLBACK_WORKER_URL]
      : [primary];

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (options?.auth === 'teacher') {
    const token = getTeacherToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  } else if (options?.auth === 'student') {
    const token = getStudentToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res: Response | null = null;
  let lastErr: unknown;
  for (const base of candidates) {
    try {
      res = await fetch(`${base}${path}`, {
        ...options,
        headers,
      });
      if (base !== primary) activeBaseOverride = base;
      break;
    } catch (err) {
      lastErr = err;
    }
  }

  if (!res) {
    throw lastErr instanceof Error ? lastErr : new Error('Network request failed');
  }
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Student Auth & Cloud Progress Endpoints
// ---------------------------------------------------------------------------

export async function registerStudent(input: {
  username: string;
  password: string;
  name: string;
  className: string;
  classNo?: number | null;
  initialProgress?: Record<string, ChapterProgressPayload>;
}): Promise<{ user: StudentAccount; progress: Record<string, ChapterProgressPayload> }> {
  const pendingAttempts = getPendingAttempts();
  const res = await apiFetch<{
    ok: boolean;
    token: string;
    user: StudentAccount;
    progress: Record<string, ChapterProgressPayload>;
  }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      pendingAttempts,
    }),
  });
  saveStudentSession(res.token, res.user);
  clearPendingAttempts();
  return { user: res.user, progress: res.progress || {} };
}

export async function loginStudent(input: {
  username: string;
  password: string;
  localProgress?: Record<string, ChapterProgressPayload>;
}): Promise<{ user: StudentAccount; progress: Record<string, ChapterProgressPayload> }> {
  const pendingAttempts = getPendingAttempts();
  const res = await apiFetch<{
    ok: boolean;
    token: string;
    user: StudentAccount;
    progress: Record<string, ChapterProgressPayload>;
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      pendingAttempts,
    }),
  });
  saveStudentSession(res.token, res.user);
  clearPendingAttempts();
  return { user: res.user, progress: res.progress || {} };
}

export async function restoreStudentSession(): Promise<{
  user: StudentAccount;
  progress: Record<string, ChapterProgressPayload>;
} | null> {
  if (!getStudentToken()) return null;
  try {
    const res = await apiFetch<{
      ok: boolean;
      user: StudentAccount;
      progress: Record<string, ChapterProgressPayload>;
    }>('/api/auth/me', { auth: 'student' });
    saveStudentSession(getStudentToken()!, res.user);
    return { user: res.user, progress: res.progress || {} };
  } catch {
    logoutStudent();
    return null;
  }
}

export async function syncProgressToCloud(
  progress: Record<string, ChapterProgressPayload>
): Promise<boolean> {
  if (!getStudentToken()) return false;
  try {
    await apiFetch('/api/progress/sync', {
      method: 'POST',
      auth: 'student',
      body: JSON.stringify({ progress }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function submitQuizAttempt(payload: {
  chapterId: ChapterId;
  score: number;
  total: number;
  answers: QuizAnswerDetail[];
}): Promise<{ synced: boolean; requiresSignIn: boolean }> {
  const account = getStudentAccount();
  const token = getStudentToken();

  if (!account || !token) {
    // Guest student: let them finish freely and buffer until they choose to save progress
    queuePendingAttempt(payload);
    return { synced: false, requiresSignIn: true };
  }

  try {
    await apiFetch('/api/attempts', {
      method: 'POST',
      auth: 'student',
      body: JSON.stringify({
        chapterId: payload.chapterId,
        score: payload.score,
        total: payload.total,
        answers: payload.answers,
      }),
    });
    return { synced: true, requiresSignIn: false };
  } catch {
    queuePendingAttempt(payload);
    return { synced: false, requiresSignIn: false };
  }
}

// ---------------------------------------------------------------------------
// Public Chapter Content (Announcements, Custom Questions, Q&A Doubts)
// ---------------------------------------------------------------------------

export async function fetchAnnouncements(chapterId?: ChapterId): Promise<AnnouncementItem[]> {
  try {
    const qs = chapterId ? `?chapter=${chapterId}` : '';
    const data = await apiFetch<{ announcements: AnnouncementItem[] }>(`/api/announcements${qs}`);
    return data.announcements || [];
  } catch {
    return [];
  }
}

export async function fetchChapterCustomQuestions(chapterId: ChapterId): Promise<CustomQuestionItem[]> {
  try {
    const data = await apiFetch<{ questions: CustomQuestionItem[] }>(`/api/questions/${chapterId}`);
    return data.questions || [];
  } catch {
    return [];
  }
}

export async function fetchChapterDoubts(chapterId: ChapterId): Promise<DoubtItem[]> {
  try {
    const data = await apiFetch<{ doubts: DoubtItem[] }>(`/api/doubts?chapter=${chapterId}`);
    return data.doubts || [];
  } catch {
    return [];
  }
}

export async function submitDoubt(payload: {
  chapterId: ChapterId;
  question: string;
  isAnonymous: boolean;
  studentName?: string;
  className?: string;
}): Promise<{ doubt: DoubtItem }> {
  const account = getStudentAccount();
  const res = await apiFetch<{ doubt: DoubtItem }>('/api/doubts', {
    method: 'POST',
    auth: getStudentToken() ? 'student' : undefined,
    body: JSON.stringify({
      chapterId: payload.chapterId,
      question: payload.question,
      isAnonymous: payload.isAnonymous,
      studentName: account?.name || payload.studentName || 'Student',
      className: account?.className || payload.className || '',
    }),
  });
  return { doubt: res.doubt };
}

// ---------------------------------------------------------------------------
// Teacher Portal API (100% Backend D1 — Salted PBKDF2 Auth)
// ---------------------------------------------------------------------------

export async function teacherLogin(passcode: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await apiFetch<{ ok: boolean; token: string }>('/api/teacher/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
    setTeacherToken(res.token);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Sign in failed.' };
  }
}

export async function changeTeacherPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    await apiFetch('/api/teacher/change-password', {
      method: 'POST',
      auth: 'teacher',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Could not update password.' };
  }
}

export async function fetchTeacherOverview(): Promise<TeacherOverviewData> {
  return apiFetch<TeacherOverviewData>('/api/teacher/overview', { auth: 'teacher' });
}

export async function downloadTeacherCsv() {
  const base = activeBaseOverride || getApiBaseUrl();
  const token = getTeacherToken();
  if (!token) throw new Error('Unauthorized');
  let res: Response;
  try {
    res = await fetch(`${base}/api/teacher/export.csv`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    res = await fetch(`${FALLBACK_WORKER_URL}/api/teacher/export.csv`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 's2-math-mastery.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export async function fetchTeacherDoubts(): Promise<DoubtItem[]> {
  const res = await apiFetch<{ doubts: DoubtItem[] }>('/api/teacher/doubts', { auth: 'teacher' });
  return res.doubts || [];
}

export async function updateTeacherDoubt(id: number, patch: { teacherReply?: string; pinned?: boolean }) {
  await apiFetch(`/api/teacher/doubts/${id}`, {
    method: 'PATCH',
    auth: 'teacher',
    body: JSON.stringify(patch),
  });
}

export async function deleteTeacherDoubt(id: number) {
  await apiFetch(`/api/teacher/doubts/${id}`, { method: 'DELETE', auth: 'teacher' });
}

export async function fetchTeacherAnnouncements(): Promise<AnnouncementItem[]> {
  const res = await apiFetch<{ announcements: AnnouncementItem[] }>('/api/teacher/announcements', {
    auth: 'teacher',
  });
  return res.announcements || [];
}

export async function createTeacherAnnouncement(input: {
  title: string;
  body: string;
  chapterId: string | null;
  priority: 'info' | 'reminder' | 'exam';
}) {
  await apiFetch('/api/teacher/announcements', {
    method: 'POST',
    auth: 'teacher',
    body: JSON.stringify(input),
  });
}

export async function toggleTeacherAnnouncement(id: number, active: boolean) {
  await apiFetch(`/api/teacher/announcements/${id}`, {
    method: 'PATCH',
    auth: 'teacher',
    body: JSON.stringify({ active }),
  });
}

export async function deleteTeacherAnnouncement(id: number) {
  await apiFetch(`/api/teacher/announcements/${id}`, { method: 'DELETE', auth: 'teacher' });
}

export async function fetchTeacherQuestions(): Promise<CustomQuestionItem[]> {
  const res = await apiFetch<{ questions: CustomQuestionItem[] }>('/api/teacher/questions', {
    auth: 'teacher',
  });
  return res.questions || [];
}

export async function createTeacherQuestion(input: {
  chapterId: ChapterId;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}) {
  await apiFetch('/api/teacher/questions', {
    method: 'POST',
    auth: 'teacher',
    body: JSON.stringify(input),
  });
}

export async function deleteTeacherQuestion(id: string) {
  await apiFetch(`/api/teacher/questions/${id}`, { method: 'DELETE', auth: 'teacher' });
}
