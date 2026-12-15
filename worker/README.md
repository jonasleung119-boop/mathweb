# S2 Math Studio — Cloudflare Workers + D1 Backend

Serverless API powering:
- **Student Profiles & Quiz Attempt Sync** (with per-question correctness analytics)
- **Teacher Dashboard (`/teacher`)** — class mastery matrix, hardest-question analytics & CSV export
- **Student Q&A / Doubt Box** — per-chapter questions with optional anonymity & teacher replies
- **Class Announcements & Custom Extra Practice Questions** (KaTeX-enabled)

## Local Development

```bash
cd worker
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

The local Worker runs at `http://127.0.0.1:8787` with a local Miniflare D1 SQLite database.
Default local teacher passcode: `math2026` (edit `worker/.dev.vars`).

## Deploy to Cloudflare Workers + D1

1. Log in to Cloudflare:
   ```bash
   npx wrangler login
   ```
2. Create the production D1 database and paste the returned `database_id` into `worker/wrangler.jsonc`:
   ```bash
   npx wrangler d1 create mathweb-db
   ```
3. Apply the schema migration to remote D1:
   ```bash
   npm run db:migrate:remote
   ```
4. Set production secrets:
   ```bash
   npx wrangler secret put TEACHER_PASSCODE
   npx wrangler secret put TOKEN_SECRET
   ```
5. Deploy the Worker:
   ```bash
   npm run deploy
   ```
6. (Optional) Attach a custom domain such as `api.math.jonasleung119.dev` in Cloudflare Dashboard → Workers & Pages → `mathweb-api` → Settings → Domains & Routes, then set `VITE_API_BASE_URL=https://api.math.jonasleung119.dev` as a GitHub Actions Repository Variable (or paste it in the Teacher Dashboard's Backend Connection panel).
