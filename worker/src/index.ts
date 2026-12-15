import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  ALLOWED_ORIGINS?: string;
  TOKEN_SECRET?: string;
};

type ChapterId = 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch7' | 'ch8';

interface ChapterProgressInput {
  visited?: boolean;
  bestScore?: number;
  totalQuestions?: number;
  bestPercent?: number;
  mastered?: boolean;
  attempts?: number;
  lastUpdated?: string;
}

interface PendingAttemptInput {
  chapterId: string;
  score: number;
  total: number;
  answers?: Array<{
    questionId: string;
    prompt: string;
    selectedIndex: number;
    isCorrect: boolean;
  }>;
}

interface StudentTokenPayload {
  role: 'student';
  sub: string;
  username: string;
  name: string;
  className: string;
  exp: number;
}

const VALID_CHAPTERS = new Set<string>(['ch2', 'ch3', 'ch4', 'ch5', 'ch7', 'ch8']);
const CHAPTER_LIST: ChapterId[] = ['ch2', 'ch3', 'ch4', 'ch5', 'ch7', 'ch8'];
const PBKDF2_ITERATIONS = 100000;

const app = new Hono<{ Bindings: Bindings }>();

// Dynamic CORS matching configured origins + localhost dev
app.use('/api/*', async (c, next) => {
  const allowed = (c.env.ALLOWED_ORIGINS || 'https://math.jonasleung119.dev,http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const middleware = cors({
    origin: (origin) => {
      if (!origin) return allowed[0] || '*';
      if (allowed.includes(origin)) return origin;
      if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return origin;
      return '';
    },
    allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  });
  return middleware(c, next);
});

// ---------------------------------------------------------------------------
// Crypto Helpers: PBKDF2-SHA256 Password Hashing & HMAC-SHA256 Signed Tokens
// ---------------------------------------------------------------------------

function getSecret(env: Bindings): string {
  return env.TOKEN_SECRET || 'mathweb-dev-token-secret-replace-me';
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const clean = hex.trim();
  const out = new Uint8Array(new ArrayBuffer(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let str = '';
  for (let i = 0; i < bytes.length; i++) {
    str += String.fromCharCode(bytes[i]);
  }
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Uint8Array {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  const len = Math.max(ba.length, bb.length);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < len; i++) {
    diff |= (ba[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
}

async function hashPassword(plain: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(plain),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations: PBKDF2_ITERATIONS,
    },
    keyMaterial,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(bits))}`;
}

async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 500000) return false;
  try {
    const salt = hexToBytes(parts[2]);
    const expectedHex = parts[3];
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(plain),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        salt,
        iterations,
      },
      keyMaterial,
      256
    );
    const actualHex = bytesToHex(new Uint8Array(bits));
    return timingSafeEqual(actualHex, expectedHex);
  } catch {
    return false;
  }
}

async function signHmac(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return toBase64Url(new Uint8Array(sig));
}

async function createToken(payload: Record<string, unknown>, env: Bindings): Promise<string> {
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await signHmac(payloadB64, getSecret(env));
  return `${payloadB64}.${sig}`;
}

async function verifyToken<T extends { role?: string; exp?: number }>(
  token: string | undefined,
  env: Bindings
): Promise<T | null> {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expected = await signHmac(payloadB64, getSecret(env));
  if (!timingSafeEqual(sig, expected)) return null;
  try {
    const json = new TextDecoder().decode(fromBase64Url(payloadB64));
    const parsed = JSON.parse(json) as T;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now() / 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getBearer(c: { req: { header: (k: string) => string | undefined } }): string | undefined {
  const auth = c.req.header('Authorization') || '';
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : undefined;
}

async function requireTeacher(c: { req: { header: (k: string) => string | undefined }; env: Bindings }) {
  const payload = await verifyToken<{ role?: string; exp?: number }>(getBearer(c), c.env);
  return payload?.role === 'teacher';
}

async function getAuthenticatedStudent(c: {
  req: { header: (k: string) => string | undefined };
  env: Bindings;
}): Promise<StudentTokenPayload | null> {
  const payload = await verifyToken<StudentTokenPayload>(getBearer(c), c.env);
  if (!payload || payload.role !== 'student' || !payload.sub) return null;
  return payload;
}

function csvCell(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// ---------------------------------------------------------------------------
// Progress & Attempt DB Helpers
// ---------------------------------------------------------------------------

async function loadUserProgressMap(db: D1Database, userId: string) {
  const { results } = await db
    .prepare(
      `SELECT chapter_id AS chapterId, visited, best_score AS bestScore,
              total_questions AS totalQuestions, best_percent AS bestPercent,
              mastered, attempts, updated_at AS lastUpdated
       FROM user_progress WHERE user_id = ?`
    )
    .bind(userId)
    .all<{
      chapterId: string;
      visited: number;
      bestScore: number;
      totalQuestions: number;
      bestPercent: number;
      mastered: number;
      attempts: number;
      lastUpdated: string;
    }>();

  const map: Record<string, ChapterProgressInput> = {};
  for (const r of results) {
    map[r.chapterId] = {
      visited: Boolean(r.visited),
      bestScore: r.bestScore,
      totalQuestions: r.totalQuestions,
      bestPercent: r.bestPercent,
      mastered: Boolean(r.mastered),
      attempts: r.attempts,
      lastUpdated: r.lastUpdated,
    };
  }
  return map;
}

async function mergeProgressEntries(
  db: D1Database,
  userId: string,
  progressMap: Record<string, ChapterProgressInput> | undefined
) {
  if (!progressMap || typeof progressMap !== 'object') return;
  for (const [chapterId, entry] of Object.entries(progressMap)) {
    if (!VALID_CHAPTERS.has(chapterId) || !entry || typeof entry !== 'object') continue;
    const visited = entry.visited ? 1 : 0;
    const bestPercent = Math.max(0, Math.min(100, Math.round(Number(entry.bestPercent) || 0)));
    const bestScore = Math.max(0, Math.round(Number(entry.bestScore) || 0));
    const totalQuestions = Math.max(0, Math.round(Number(entry.totalQuestions) || 0));
    const mastered = entry.mastered || bestPercent >= 70 ? 1 : 0;
    const attempts = Math.max(0, Math.round(Number(entry.attempts) || 0));
    if (!visited && attempts === 0 && bestPercent === 0) continue;

    await db
      .prepare(
        `INSERT INTO user_progress (user_id, chapter_id, visited, best_score, total_questions, best_percent, mastered, attempts, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(user_id, chapter_id) DO UPDATE SET
           visited = MAX(user_progress.visited, excluded.visited),
           best_score = CASE WHEN excluded.best_percent >= user_progress.best_percent THEN MAX(user_progress.best_score, excluded.best_score) ELSE user_progress.best_score END,
           total_questions = CASE WHEN excluded.best_percent >= user_progress.best_percent AND excluded.total_questions > 0 THEN excluded.total_questions ELSE user_progress.total_questions END,
           best_percent = MAX(user_progress.best_percent, excluded.best_percent),
           mastered = MAX(user_progress.mastered, excluded.mastered),
           attempts = MAX(user_progress.attempts, excluded.attempts),
           updated_at = datetime('now')`
      )
      .bind(userId, chapterId, visited, bestScore, totalQuestions, bestPercent, mastered, attempts)
      .run();
  }
}

async function insertAttemptWithQuestions(
  db: D1Database,
  user: { id: string; name: string; className: string },
  attempt: PendingAttemptInput
) {
  const chapterId = (attempt.chapterId || '').trim();
  if (!VALID_CHAPTERS.has(chapterId)) return null;
  const total = Math.max(1, Math.min(100, Math.round(Number(attempt.total) || 1)));
  const score = Math.max(0, Math.min(total, Math.round(Number(attempt.score) || 0)));
  const percent = Math.round((score / total) * 100);
  const mastered = percent >= 70 ? 1 : 0;

  const insertAttempt = await db
    .prepare(
      `INSERT INTO quiz_attempts (student_id, student_name, class_name, chapter_id, score, total, percent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(user.id, user.name, user.className, chapterId, score, total, percent)
    .run();

  const attemptId = insertAttempt.meta.last_row_id;

  if (Array.isArray(attempt.answers) && attempt.answers.length > 0) {
    const stmts = attempt.answers.slice(0, 50).map((a) =>
      db
        .prepare(
          `INSERT INTO question_attempts (attempt_id, chapter_id, question_id, question_prompt, selected_index, is_correct)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .bind(
          attemptId,
          chapterId,
          String(a.questionId || '').slice(0, 80),
          String(a.prompt || '').slice(0, 280),
          Math.round(Number(a.selectedIndex) || 0),
          a.isCorrect ? 1 : 0
        )
    );
    await db.batch(stmts);
  }

  // Also keep user_progress up to date if user exists in users table
  await db
    .prepare(
      `INSERT INTO user_progress (user_id, chapter_id, visited, best_score, total_questions, best_percent, mastered, attempts, updated_at)
       SELECT id, ?, 1, ?, ?, ?, ?, 1, datetime('now') FROM users WHERE id = ?
       ON CONFLICT(user_id, chapter_id) DO UPDATE SET
         visited = 1,
         best_score = CASE WHEN excluded.best_percent >= user_progress.best_percent THEN excluded.best_score ELSE user_progress.best_score END,
         total_questions = CASE WHEN excluded.best_percent >= user_progress.best_percent THEN excluded.total_questions ELSE user_progress.total_questions END,
         best_percent = MAX(user_progress.best_percent, excluded.best_percent),
         mastered = MAX(user_progress.mastered, excluded.mastered),
         attempts = user_progress.attempts + 1,
         updated_at = datetime('now')`
    )
    .bind(chapterId, score, total, percent, mastered, user.id)
    .run();

  return { attemptId, percent };
}

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------

app.get('/api/health', async (c) => {
  try {
    await c.env.DB.prepare('SELECT 1 AS ok').first();
    return c.json({ ok: true, service: 'mathweb-api', db: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    return c.json({ ok: false, service: 'mathweb-api', error: String(err) }, 500);
  }
});

// ---------------------------------------------------------------------------
// Student Authentication & Cloud Progress Routes
// ---------------------------------------------------------------------------

app.post('/api/auth/register', async (c) => {
  const body = await c.req.json<{
    username?: string;
    password?: string;
    name?: string;
    className?: string;
    classNo?: number | null;
    initialProgress?: Record<string, ChapterProgressInput>;
    pendingAttempts?: PendingAttemptInput[];
  }>();

  const username = (body.username || '').trim().toLowerCase().slice(0, 32);
  const password = String(body.password || '');
  const name = (body.name || '').trim().slice(0, 60);
  const className = (body.className || '').trim().toUpperCase().slice(0, 12);
  const classNo =
    body.classNo !== undefined && body.classNo !== null && Number.isFinite(Number(body.classNo))
      ? Math.max(1, Math.min(60, Math.round(Number(body.classNo))))
      : null;

  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return c.json({ error: 'Username must be 3–32 characters (letters, numbers, ., _, -).' }, 400);
  }
  if (password.length < 4 || password.length > 100) {
    return c.json({ error: 'Password must be at least 4 characters.' }, 400);
  }
  if (!name || !className) {
    return c.json({ error: 'Full name and class are required.' }, 400);
  }

  const existing = await c.env.DB.prepare(`SELECT id FROM users WHERE LOWER(username) = ?`)
    .bind(username)
    .first<{ id: string }>();
  if (existing) {
    return c.json({ error: 'That username is already registered. Please sign in instead.' }, 409);
  }

  const id = `usr-${crypto.randomUUID()}`;
  const passwordHash = await hashPassword(password);

  await c.env.DB.prepare(
    `INSERT INTO users (id, username, password_hash, name, class_name, class_no, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
  )
    .bind(id, username, passwordHash, name, className, classNo)
    .run();

  await c.env.DB.prepare(
    `INSERT INTO students (id, name, class_name, class_no, last_seen_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       class_name = excluded.class_name,
       class_no = excluded.class_no,
       last_seen_at = datetime('now')`
  )
    .bind(id, name, className, classNo)
    .run();

  // Save any progress & quiz attempts completed before creating the account
  await mergeProgressEntries(c.env.DB, id, body.initialProgress);
  if (Array.isArray(body.pendingAttempts)) {
    for (const att of body.pendingAttempts.slice(0, 20)) {
      await insertAttemptWithQuestions(c.env.DB, { id, name, className }, att);
    }
  }

  const token = await createToken(
    {
      role: 'student',
      sub: id,
      username,
      name,
      className,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    },
    c.env
  );

  const progress = await loadUserProgressMap(c.env.DB, id);

  return c.json(
    {
      ok: true,
      token,
      user: { id, username, name, className, classNo },
      progress,
    },
    201
  );
});

app.post('/api/auth/login', async (c) => {
  const body = await c.req.json<{
    username?: string;
    password?: string;
    localProgress?: Record<string, ChapterProgressInput>;
    pendingAttempts?: PendingAttemptInput[];
  }>();

  const username = (body.username || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!username || !password) {
    return c.json({ error: 'Username and password are required.' }, 400);
  }

  const user = await c.env.DB.prepare(
    `SELECT id, username, password_hash AS passwordHash, name, class_name AS className, class_no AS classNo
     FROM users WHERE LOWER(username) = ?`
  )
    .bind(username)
    .first<{
      id: string;
      username: string;
      passwordHash: string;
      name: string;
      className: string;
      classNo: number | null;
    }>();

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  await c.env.DB.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`).bind(user.id).run();
  await c.env.DB.prepare(
    `INSERT INTO students (id, name, class_name, class_no, last_seen_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       class_name = excluded.class_name,
       class_no = excluded.class_no,
       last_seen_at = datetime('now')`
  )
    .bind(user.id, user.name, user.className, user.classNo)
    .run();

  // Merge any progress completed as a guest before signing in
  await mergeProgressEntries(c.env.DB, user.id, body.localProgress);
  if (Array.isArray(body.pendingAttempts)) {
    for (const att of body.pendingAttempts.slice(0, 20)) {
      await insertAttemptWithQuestions(
        c.env.DB,
        { id: user.id, name: user.name, className: user.className },
        att
      );
    }
  }

  const token = await createToken(
    {
      role: 'student',
      sub: user.id,
      username: user.username,
      name: user.name,
      className: user.className,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    },
    c.env
  );

  const progress = await loadUserProgressMap(c.env.DB, user.id);

  return c.json({
    ok: true,
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      className: user.className,
      classNo: user.classNo,
    },
    progress,
  });
});

app.get('/api/auth/me', async (c) => {
  const auth = await getAuthenticatedStudent(c);
  if (!auth) return c.json({ error: 'Unauthorized' }, 401);

  const user = await c.env.DB.prepare(
    `SELECT id, username, name, class_name AS className, class_no AS classNo
     FROM users WHERE id = ?`
  )
    .bind(auth.sub)
    .first<{ id: string; username: string; name: string; className: string; classNo: number | null }>();

  if (!user) return c.json({ error: 'Account not found' }, 401);

  const progress = await loadUserProgressMap(c.env.DB, user.id);
  return c.json({ ok: true, user, progress });
});

app.post('/api/progress/sync', async (c) => {
  const auth = await getAuthenticatedStudent(c);
  if (!auth) return c.json({ error: 'Unauthorized' }, 401);

  const body = await c.req.json<{ progress?: Record<string, ChapterProgressInput> }>();
  await mergeProgressEntries(c.env.DB, auth.sub, body.progress);
  const progress = await loadUserProgressMap(c.env.DB, auth.sub);
  return c.json({ ok: true, progress });
});

// Record quiz attempt + per-question stats (requires or attaches authenticated student)
app.post('/api/attempts', async (c) => {
  const auth = await getAuthenticatedStudent(c);
  const body = await c.req.json<{
    studentId?: string;
    studentName?: string;
    className?: string;
    chapterId?: string;
    score?: number;
    total?: number;
    answers?: Array<{
      questionId: string;
      prompt: string;
      selectedIndex: number;
      isCorrect: boolean;
    }>;
  }>();

  const chapterId = (body.chapterId || '').trim();
  if (!VALID_CHAPTERS.has(chapterId)) {
    return c.json({ error: 'Invalid chapterId.' }, 400);
  }

  const studentId = auth?.sub || (body.studentId || '').trim().slice(0, 64) || 'guest';
  const studentName = auth?.name || (body.studentName || 'Guest Student').trim().slice(0, 60);
  const className = auth?.className || (body.className || 'Unassigned').trim().toUpperCase().slice(0, 12);

  if (studentId !== 'guest') {
    await c.env.DB.prepare(
      `INSERT INTO students (id, name, class_name, last_seen_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         class_name = excluded.class_name,
         last_seen_at = datetime('now')`
    )
      .bind(studentId, studentName, className)
      .run();
  }

  const result = await insertAttemptWithQuestions(
    c.env.DB,
    { id: studentId, name: studentName, className },
    {
      chapterId,
      score: Number(body.score) || 0,
      total: Number(body.total) || 1,
      answers: body.answers,
    }
  );

  return c.json({ ok: true, ...result }, 201);
});

// Active announcements (global + optional chapter)
app.get('/api/announcements', async (c) => {
  const chapter = c.req.query('chapter');
  const query =
    chapter && VALID_CHAPTERS.has(chapter)
      ? c.env.DB.prepare(
          `SELECT id, title, body, chapter_id AS chapterId, priority, active, created_at AS createdAt
           FROM announcements
           WHERE active = 1 AND (chapter_id IS NULL OR chapter_id = '' OR chapter_id = ?)
           ORDER BY id DESC LIMIT 10`
        ).bind(chapter)
      : c.env.DB.prepare(
          `SELECT id, title, body, chapter_id AS chapterId, priority, active, created_at AS createdAt
           FROM announcements
           WHERE active = 1
           ORDER BY id DESC LIMIT 10`
        );

  const { results } = await query.all();
  return c.json({ announcements: results });
});

// Custom teacher extra practice questions for a chapter
app.get('/api/questions/:chapterId', async (c) => {
  const chapterId = c.req.param('chapterId');
  if (!VALID_CHAPTERS.has(chapterId)) {
    return c.json({ error: 'Invalid chapterId' }, 400);
  }
  const { results } = await c.env.DB.prepare(
    `SELECT id, chapter_id AS chapterId, prompt, options_json AS optionsJson,
            correct_index AS correctIndex, hint, explanation, created_at AS createdAt
     FROM custom_questions
     WHERE chapter_id = ? AND active = 1
     ORDER BY created_at ASC`
  )
    .bind(chapterId)
    .all<{
      id: string;
      chapterId: string;
      prompt: string;
      optionsJson: string;
      correctIndex: number;
      hint: string;
      explanation: string;
      createdAt: string;
    }>();

  const questions = results.map((r) => ({
    id: r.id,
    chapterId: r.chapterId,
    prompt: r.prompt,
    options: JSON.parse(r.optionsJson) as string[],
    correctIndex: r.correctIndex,
    hint: r.hint,
    explanation: r.explanation,
    isTeacherExtra: true,
    createdAt: r.createdAt,
  }));

  return c.json({ questions });
});

// Public chapter Q&A doubts (hides name when anonymous)
app.get('/api/doubts', async (c) => {
  const chapter = c.req.query('chapter');
  const stmt =
    chapter && VALID_CHAPTERS.has(chapter)
      ? c.env.DB.prepare(
          `SELECT id, chapter_id AS chapterId, student_name AS studentName, class_name AS className,
                  is_anonymous AS isAnonymous, question, teacher_reply AS teacherReply,
                  replied_at AS repliedAt, pinned, created_at AS createdAt
           FROM doubts
           WHERE chapter_id = ?
           ORDER BY pinned DESC, (teacher_reply IS NOT NULL) DESC, id DESC
           LIMIT 50`
        ).bind(chapter)
      : c.env.DB.prepare(
          `SELECT id, chapter_id AS chapterId, student_name AS studentName, class_name AS className,
                  is_anonymous AS isAnonymous, question, teacher_reply AS teacherReply,
                  replied_at AS repliedAt, pinned, created_at AS createdAt
           FROM doubts
           ORDER BY pinned DESC, id DESC
           LIMIT 50`
        );

  const { results } = await stmt.all<{
    id: number;
    chapterId: string;
    studentName: string;
    className: string;
    isAnonymous: number;
    question: string;
    teacherReply: string | null;
    repliedAt: string | null;
    pinned: number;
    createdAt: string;
  }>();

  const doubts = results.map((d) => ({
    id: d.id,
    chapterId: d.chapterId,
    displayName: d.isAnonymous ? 'Anonymous Student' : d.studentName,
    className: d.className,
    isAnonymous: Boolean(d.isAnonymous),
    question: d.question,
    teacherReply: d.teacherReply,
    repliedAt: d.repliedAt,
    pinned: Boolean(d.pinned),
    createdAt: d.createdAt,
  }));

  return c.json({ doubts });
});

// Submit a student doubt
app.post('/api/doubts', async (c) => {
  const auth = await getAuthenticatedStudent(c);
  const body = await c.req.json<{
    chapterId?: string;
    studentName?: string;
    className?: string;
    isAnonymous?: boolean;
    question?: string;
  }>();

  const chapterId = (body.chapterId || '').trim();
  const question = (body.question || '').trim().slice(0, 800);
  const studentName = auth?.name || (body.studentName || 'Student').trim().slice(0, 60);
  const className = auth?.className || (body.className || '').trim().toUpperCase().slice(0, 12);
  const isAnonymous = body.isAnonymous ? 1 : 0;

  if (!VALID_CHAPTERS.has(chapterId)) {
    return c.json({ error: 'Invalid chapter.' }, 400);
  }
  if (question.length < 4) {
    return c.json({ error: 'Please write a clear question (at least 4 characters).' }, 400);
  }

  const res = await c.env.DB.prepare(
    `INSERT INTO doubts (chapter_id, student_name, class_name, is_anonymous, question)
     VALUES (?, ?, ?, ?, ?)`
  )
    .bind(chapterId, studentName, className, isAnonymous, question)
    .run();

  return c.json(
    {
      ok: true,
      doubt: {
        id: res.meta.last_row_id,
        chapterId,
        displayName: isAnonymous ? 'Anonymous Student' : studentName,
        className,
        isAnonymous: Boolean(isAnonymous),
        question,
        teacherReply: null,
        repliedAt: null,
        pinned: false,
        createdAt: new Date().toISOString(),
      },
    },
    201
  );
});

// ---------------------------------------------------------------------------
// Teacher Auth (Hashed PBKDF2-SHA256 in D1) & Protected Routes
// ---------------------------------------------------------------------------

app.post('/api/teacher/login', async (c) => {
  const body = await c.req.json<{ passcode?: string }>();
  const passcode = String(body.passcode || '').trim();
  if (!passcode) {
    return c.json({ error: 'Teacher password is required.' }, 400);
  }

  const cred = await c.env.DB.prepare(
    `SELECT password_hash AS passwordHash FROM teacher_credentials WHERE id = 1`
  ).first<{ passwordHash: string }>();

  if (!cred || !(await verifyPassword(passcode, cred.passwordHash))) {
    return c.json({ error: 'Incorrect teacher password.' }, 401);
  }

  const token = await createToken(
    { role: 'teacher', exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 },
    c.env
  );
  return c.json({ ok: true, token });
});

app.post('/api/teacher/change-password', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const body = await c.req.json<{ currentPassword?: string; newPassword?: string }>();
  const currentPassword = String(body.currentPassword || '');
  const newPassword = String(body.newPassword || '').trim();

  if (newPassword.length < 6 || newPassword.length > 100) {
    return c.json({ error: 'New password must be at least 6 characters.' }, 400);
  }

  const cred = await c.env.DB.prepare(
    `SELECT password_hash AS passwordHash FROM teacher_credentials WHERE id = 1`
  ).first<{ passwordHash: string }>();

  if (!cred || !(await verifyPassword(currentPassword, cred.passwordHash))) {
    return c.json({ error: 'Current password is incorrect.' }, 401);
  }

  const nextHash = await hashPassword(newPassword);
  await c.env.DB.prepare(
    `UPDATE teacher_credentials SET password_hash = ?, updated_at = datetime('now') WHERE id = 1`
  )
    .bind(nextHash)
    .run();

  return c.json({ ok: true });
});

app.get('/api/teacher/overview', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);

  const [
    usersRes,
    studentsRes,
    progressRes,
    attemptsRes,
    chapterSummaryRes,
    hardestRes,
    recentRes,
    openDoubtsRow,
    customQRow,
  ] = await Promise.all([
    c.env.DB.prepare(
      `SELECT id, username, name, class_name AS className, class_no AS classNo, last_login_at AS lastSeenAt
       FROM users ORDER BY class_name ASC, class_no ASC, name ASC`
    ).all<{
      id: string;
      username: string;
      name: string;
      className: string;
      classNo: number | null;
      lastSeenAt: string;
    }>(),
    c.env.DB.prepare(
      `SELECT id, name, class_name AS className, class_no AS classNo, last_seen_at AS lastSeenAt
       FROM students ORDER BY class_name ASC, class_no ASC, name ASC`
    ).all<{ id: string; name: string; className: string; classNo: number | null; lastSeenAt: string }>(),
    c.env.DB.prepare(
      `SELECT user_id AS userId, chapter_id AS chapterId, best_percent AS bestPercent, attempts, updated_at AS updatedAt
       FROM user_progress`
    ).all<{ userId: string; chapterId: string; bestPercent: number; attempts: number; updatedAt: string }>(),
    c.env.DB.prepare(
      `SELECT student_id AS studentId, student_name AS studentName, class_name AS className,
              chapter_id AS chapterId, MAX(percent) AS bestPercent, COUNT(*) AS attempts,
              MAX(created_at) AS lastAttemptAt
       FROM quiz_attempts
       GROUP BY student_id, chapter_id`
    ).all<{
      studentId: string;
      studentName: string;
      className: string;
      chapterId: string;
      bestPercent: number;
      attempts: number;
      lastAttemptAt: string;
    }>(),
    c.env.DB.prepare(
      `SELECT chapter_id AS chapterId, COUNT(*) AS attempts,
              ROUND(AVG(percent), 1) AS avgPercent,
              COUNT(DISTINCT CASE WHEN percent >= 70 THEN student_id END) AS masteredStudents
       FROM quiz_attempts
       GROUP BY chapter_id`
    ).all<{ chapterId: string; attempts: number; avgPercent: number; masteredStudents: number }>(),
    c.env.DB.prepare(
      `SELECT chapter_id AS chapterId, question_id AS questionId, question_prompt AS prompt,
              COUNT(*) AS totalAnswers,
              SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correctAnswers,
              ROUND(100.0 * SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) / COUNT(*), 1) AS accuracyPercent
       FROM question_attempts
       GROUP BY chapter_id, question_id
       HAVING COUNT(*) >= 1
       ORDER BY accuracyPercent ASC, totalAnswers DESC
       LIMIT 12`
    ).all<{
      chapterId: string;
      questionId: string;
      prompt: string;
      totalAnswers: number;
      correctAnswers: number;
      accuracyPercent: number;
    }>(),
    c.env.DB.prepare(
      `SELECT id, student_name AS studentName, class_name AS className, chapter_id AS chapterId,
              score, total, percent, created_at AS createdAt
       FROM quiz_attempts
       ORDER BY id DESC
       LIMIT 20`
    ).all(),
    c.env.DB.prepare(`SELECT COUNT(*) AS cnt FROM doubts WHERE teacher_reply IS NULL OR teacher_reply = ''`).first<{
      cnt: number;
    }>(),
    c.env.DB.prepare(`SELECT COUNT(*) AS cnt FROM custom_questions WHERE active = 1`).first<{ cnt: number }>(),
  ]);

  const rosterMap = new Map<
    string,
    {
      id: string;
      username?: string;
      name: string;
      className: string;
      classNo: number | null;
      lastSeenAt: string;
      chapters: Record<string, { bestPercent: number; attempts: number }>;
      masteredCount: number;
    }
  >();

  for (const u of usersRes.results) {
    rosterMap.set(u.id, {
      id: u.id,
      username: u.username,
      name: u.name,
      className: u.className,
      classNo: u.classNo,
      lastSeenAt: u.lastSeenAt,
      chapters: {},
      masteredCount: 0,
    });
  }

  for (const s of studentsRes.results) {
    if (!rosterMap.has(s.id)) {
      rosterMap.set(s.id, {
        id: s.id,
        name: s.name,
        className: s.className,
        classNo: s.classNo,
        lastSeenAt: s.lastSeenAt,
        chapters: {},
        masteredCount: 0,
      });
    }
  }

  for (const p of progressRes.results) {
    const entry = rosterMap.get(p.userId);
    if (!entry) continue;
    if (p.attempts > 0 || p.bestPercent > 0) {
      entry.chapters[p.chapterId] = {
        bestPercent: p.bestPercent,
        attempts: Math.max(1, p.attempts),
      };
    }
  }

  for (const row of attemptsRes.results) {
    let entry = rosterMap.get(row.studentId);
    if (!entry) {
      entry = {
        id: row.studentId,
        name: row.studentName,
        className: row.className,
        classNo: null,
        lastSeenAt: row.lastAttemptAt,
        chapters: {},
        masteredCount: 0,
      };
      rosterMap.set(row.studentId, entry);
    }
    const existing = entry.chapters[row.chapterId];
    entry.chapters[row.chapterId] = {
      bestPercent: Math.max(existing?.bestPercent ?? 0, row.bestPercent),
      attempts: Math.max(existing?.attempts ?? 0, row.attempts),
    };
  }

  for (const entry of rosterMap.values()) {
    entry.masteredCount = CHAPTER_LIST.filter((ch) => (entry.chapters[ch]?.bestPercent ?? 0) >= 70).length;
  }

  const chapterMap = new Map(chapterSummaryRes.results.map((r) => [r.chapterId, r]));
  const chapterBreakdown = CHAPTER_LIST.map((ch) => {
    const stat = chapterMap.get(ch);
    return {
      chapterId: ch,
      attempts: stat?.attempts ?? 0,
      avgPercent: stat?.avgPercent ?? 0,
      masteredStudents: stat?.masteredStudents ?? 0,
    };
  });

  const totalAttempts = chapterBreakdown.reduce((s, x) => s + x.attempts, 0);
  const weightedSum = chapterBreakdown.reduce((s, x) => s + x.avgPercent * x.attempts, 0);
  const overallAvg = totalAttempts > 0 ? Math.round(weightedSum / totalAttempts) : 0;

  return c.json({
    summary: {
      totalStudents: rosterMap.size,
      totalAttempts,
      avgPercent: overallAvg,
      openDoubts: openDoubtsRow?.cnt ?? 0,
      customQuestions: customQRow?.cnt ?? 0,
    },
    chapterBreakdown,
    roster: Array.from(rosterMap.values()),
    hardestQuestions: hardestRes.results,
    recentAttempts: recentRes.results,
  });
});

app.get('/api/teacher/export.csv', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);

  const [usersRes, progressRes, attemptsRes] = await Promise.all([
    c.env.DB.prepare(
      `SELECT id, username, name, class_name AS className, class_no AS classNo
       FROM users ORDER BY class_name ASC, class_no ASC, name ASC`
    ).all<{ id: string; username: string; name: string; className: string; classNo: number | null }>(),
    c.env.DB.prepare(
      `SELECT user_id AS userId, chapter_id AS chapterId, best_percent AS bestPercent, attempts FROM user_progress`
    ).all<{ userId: string; chapterId: string; bestPercent: number; attempts: number }>(),
    c.env.DB.prepare(
      `SELECT student_id AS studentId, student_name AS studentName, class_name AS className,
              chapter_id AS chapterId, MAX(percent) AS bestPercent, COUNT(*) AS attempts
       FROM quiz_attempts
       GROUP BY student_id, chapter_id`
    ).all<{
      studentId: string;
      studentName: string;
      className: string;
      chapterId: string;
      bestPercent: number;
      attempts: number;
    }>(),
  ]);

  const byStudent = new Map<
    string,
    { username: string; name: string; className: string; scores: Record<string, number>; attempts: number }
  >();

  for (const u of usersRes.results) {
    byStudent.set(u.id, { username: u.username, name: u.name, className: u.className, scores: {}, attempts: 0 });
  }
  for (const p of progressRes.results) {
    const item = byStudent.get(p.userId);
    if (item && (p.attempts > 0 || p.bestPercent > 0)) {
      item.scores[p.chapterId] = p.bestPercent;
      item.attempts += p.attempts;
    }
  }
  for (const r of attemptsRes.results) {
    let item = byStudent.get(r.studentId);
    if (!item) {
      item = { username: '', name: r.studentName, className: r.className, scores: {}, attempts: 0 };
      byStudent.set(r.studentId, item);
    }
    item.scores[r.chapterId] = Math.max(item.scores[r.chapterId] ?? 0, r.bestPercent);
    item.attempts = Math.max(item.attempts, r.attempts);
  }

  const header = [
    'Username',
    'Student Name',
    'Class',
    'Ch.2 (%)',
    'Ch.3 (%)',
    'Ch.4 (%)',
    'Ch.5 (%)',
    'Ch.7 (%)',
    'Ch.8 (%)',
    'Mastered',
    'Total Attempts',
  ];
  const lines = [header.map(csvCell).join(',')];

  for (const s of byStudent.values()) {
    const mastered = CHAPTER_LIST.filter((ch) => (s.scores[ch] ?? 0) >= 70).length;
    lines.push(
      [
        s.username,
        s.name,
        s.className,
        ...CHAPTER_LIST.map((ch) => (s.scores[ch] !== undefined ? s.scores[ch] : '')),
        `${mastered}/6`,
        s.attempts,
      ]
        .map(csvCell)
        .join(',')
    );
  }

  return new Response(lines.join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="s2-math-mastery.csv"',
    },
  });
});

// Teacher doubts management
app.get('/api/teacher/doubts', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const { results } = await c.env.DB.prepare(
    `SELECT id, chapter_id AS chapterId, student_name AS studentName, class_name AS className,
            is_anonymous AS isAnonymous, question, teacher_reply AS teacherReply,
            replied_at AS repliedAt, pinned, created_at AS createdAt
     FROM doubts
     ORDER BY (teacher_reply IS NULL OR teacher_reply = '') DESC, pinned DESC, id DESC
     LIMIT 100`
  ).all();
  return c.json({ doubts: results });
});

app.patch('/api/teacher/doubts/:id', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400);

  const body = await c.req.json<{ teacherReply?: string; pinned?: boolean }>();
  if (body.teacherReply !== undefined) {
    const reply = body.teacherReply.trim().slice(0, 1500);
    await c.env.DB.prepare(
      `UPDATE doubts SET teacher_reply = ?, replied_at = CASE WHEN ? != '' THEN datetime('now') ELSE NULL END WHERE id = ?`
    )
      .bind(reply, reply, id)
      .run();
  }
  if (body.pinned !== undefined) {
    await c.env.DB.prepare(`UPDATE doubts SET pinned = ? WHERE id = ?`).bind(body.pinned ? 1 : 0, id).run();
  }
  return c.json({ ok: true });
});

app.delete('/api/teacher/doubts/:id', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400);
  await c.env.DB.prepare(`DELETE FROM doubts WHERE id = ?`).bind(id).run();
  return c.json({ ok: true });
});

// Teacher announcements CRUD
app.get('/api/teacher/announcements', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const { results } = await c.env.DB.prepare(
    `SELECT id, title, body, chapter_id AS chapterId, priority, active, created_at AS createdAt
     FROM announcements ORDER BY id DESC LIMIT 50`
  ).all();
  return c.json({ announcements: results });
});

app.post('/api/teacher/announcements', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const body = await c.req.json<{
    title?: string;
    body?: string;
    chapterId?: string | null;
    priority?: 'info' | 'reminder' | 'exam';
  }>();
  const title = (body.title || '').trim().slice(0, 120);
  const text = (body.body || '').trim().slice(0, 600);
  const chapterId = body.chapterId && VALID_CHAPTERS.has(body.chapterId) ? body.chapterId : null;
  const priority = body.priority && ['info', 'reminder', 'exam'].includes(body.priority) ? body.priority : 'info';

  if (!title || !text) return c.json({ error: 'Title and message body are required.' }, 400);

  const res = await c.env.DB.prepare(
    `INSERT INTO announcements (title, body, chapter_id, priority, active) VALUES (?, ?, ?, ?, 1)`
  )
    .bind(title, text, chapterId, priority)
    .run();

  return c.json({ ok: true, id: res.meta.last_row_id }, 201);
});

app.patch('/api/teacher/announcements/:id', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400);
  const body = await c.req.json<{ active?: boolean }>();
  if (body.active !== undefined) {
    await c.env.DB.prepare(`UPDATE announcements SET active = ? WHERE id = ?`).bind(body.active ? 1 : 0, id).run();
  }
  return c.json({ ok: true });
});

app.delete('/api/teacher/announcements/:id', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400);
  await c.env.DB.prepare(`DELETE FROM announcements WHERE id = ?`).bind(id).run();
  return c.json({ ok: true });
});

// Teacher custom extra questions CRUD
app.get('/api/teacher/questions', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const { results } = await c.env.DB.prepare(
    `SELECT id, chapter_id AS chapterId, prompt, options_json AS optionsJson,
            correct_index AS correctIndex, hint, explanation, active, created_at AS createdAt
     FROM custom_questions ORDER BY created_at DESC LIMIT 100`
  ).all<{
    id: string;
    chapterId: string;
    prompt: string;
    optionsJson: string;
    correctIndex: number;
    hint: string;
    explanation: string;
    active: number;
    createdAt: string;
  }>();
  return c.json({
    questions: results.map((r) => ({
      id: r.id,
      chapterId: r.chapterId,
      prompt: r.prompt,
      options: JSON.parse(r.optionsJson) as string[],
      correctIndex: r.correctIndex,
      hint: r.hint,
      explanation: r.explanation,
      active: Boolean(r.active),
      createdAt: r.createdAt,
    })),
  });
});

app.post('/api/teacher/questions', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const body = await c.req.json<{
    chapterId?: string;
    prompt?: string;
    options?: string[];
    correctIndex?: number;
    hint?: string;
    explanation?: string;
  }>();

  const chapterId = (body.chapterId || '').trim();
  const prompt = (body.prompt || '').trim().slice(0, 600);
  const options = Array.isArray(body.options) ? body.options.map((o) => String(o).trim()).filter(Boolean) : [];
  const correctIndex = Number(body.correctIndex);
  const hint = (body.hint || '').trim().slice(0, 300);
  const explanation = (body.explanation || '').trim().slice(0, 800);

  if (!VALID_CHAPTERS.has(chapterId)) return c.json({ error: 'Invalid chapter.' }, 400);
  if (!prompt || options.length < 2 || options.length > 6) {
    return c.json({ error: 'Prompt and 2–6 answer options are required.' }, 400);
  }
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
    return c.json({ error: 'Valid correctIndex is required.' }, 400);
  }
  if (!explanation) return c.json({ error: 'Worked explanation is required.' }, 400);

  const id = `extra-${chapterId}-${crypto.randomUUID().slice(0, 8)}`;
  await c.env.DB.prepare(
    `INSERT INTO custom_questions (id, chapter_id, prompt, options_json, correct_index, hint, explanation, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  )
    .bind(id, chapterId, prompt, JSON.stringify(options), correctIndex, hint, explanation)
    .run();

  return c.json({ ok: true, id }, 201);
});

app.delete('/api/teacher/questions/:id', async (c) => {
  if (!(await requireTeacher(c))) return c.json({ error: 'Unauthorized' }, 401);
  const id = c.req.param('id');
  await c.env.DB.prepare(`DELETE FROM custom_questions WHERE id = ?`).bind(id).run();
  return c.json({ ok: true });
});

export default app;
