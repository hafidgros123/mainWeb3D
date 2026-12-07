---
paths:
  - "worker/**"
  - "src/auth/**"
  - "src/lib/auth.ts"
  - "src/lib/supabaseClient.ts"
  - "src/lib/gemini.ts"
  - "src/gamble/**"
  - "src/diceGamble/**"
  - "src/shared/PageComments.tsx"
  - "src/pages/profile/**"
  - "wrangler.toml"
  - "vercel.json"
---

# Security rules

This work is Opus territory: delegate to `opus-reviewer` or tell the owner to switch before big changes here.

- Frontend checks are UX only. Admin, delete, comment and rate-limit rules must be enforced by Supabase policies/RPCs
  or `worker/index.js`. Never trust `isAdmin` from the client for anything that matters.
- `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` only in `secret/.env` (local) or Worker secrets. Never in `VITE_*`,
  never in logs, never in a commit. Do not open `secret/.env`.
- The publishable Supabase key is not authorization for server-only actions.
- `/api/delete-account` deletes data and Auth users with the service role: any edit needs a written reason in the
  spec and a manual test with a throwaway account.
- `grant_gamble_admin` (score 95) and the quiz failure path are the riskiest flows. Do not change thresholds, quiz
  consequences or admin grants without the owner saying so.
- The chat command `/0`..`/95` is client-side and can be spoofed by anyone with the console. The database must not
  hand out rewards from a client-supplied score alone. Flag it, do not widen it.
- Media route `/watch`: `src` must stay a same-origin absolute path.
- Game iframe `postMessage`: keep both `event.origin` and `event.source` checks.
- No SQL migrations live in this repo. For DB changes give the owner the exact SQL and say it must be run in
  Supabase separately. Keep `worker/index.js` and the frontend assumptions in sync.
- CORS: `ALLOWED_ORIGIN` is read by the Worker only. Do not use `*`.
