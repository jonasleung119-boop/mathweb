# S2 Math Studio — Cloudflare Workers + D1 Backend

Serverless API powering `https://math-api.jonasleung119.dev`:
- **Student Accounts & Cloud Progress Sync** (PBKDF2-SHA256 salted passwords, 7-day HMAC-SHA256 sessions, full per-chapter mastery & quiz attempt sync)
- **Teacher Studio (`/teacher`)** — salted PBKDF2-SHA256 hashed teacher password stored in D1 (`teacher_credentials`), class mastery matrix, hardest-question analytics & CSV export
- **Student Q&A / Doubt Box** — per-chapter questions with optional peer anonymity & teacher replies
- **Class Announcements & Custom Extra Practice Questions** (KaTeX-enabled)

## Local Development

```bash
cd worker
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

## Deploy to Cloudflare Workers + D1

```bash
cd worker
npm run db:migrate:remote
npm run deploy
```
