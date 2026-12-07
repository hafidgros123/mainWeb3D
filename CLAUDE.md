# CLAUDE.md - EllenBot Animated Link 3D (`appmain-menu`)

Personal React/Vite site: game hub, Supabase accounts + comments, Gemini "Ellen" chat, anime catalog, dice gamble,
Three.js model viewer. Full detail is in `README.md` - read it before big changes. This file is the quick map.

Repo: github.com/hafidgros123/mainWeb3D. Branches: `main` and `dev` (same build; the Vercel domain
nomnomjaws.vercel.app serves **dev**). Work on `dev`.
Obsidian vault with notes on this project: `C:\z-Vault\mainWeb3D\` (hub: `mainWeb3D.md`).

**Rules, subagents and commands live in `.claude/`** (index: `.claude/README.md`): `rules/` (workflow, model delegation,
security, glitch effect), `agents/` (`haiku-worker`, `opus-reviewer`), `commands/` (`/finish`). Scoped rules load
only when you touch matching files. The sections below are the short version.

## Always do (read this first)

1. **Use skills.** Check what skills apply before acting. Always:
   - `superpowers` workflow: brainstorming -> writing-plans -> test/verify. Specs and plans go in
     `docs/superpowers/specs/` and `docs/superpowers/plans/` (dated `YYYY-MM-DD-name.md`).
   - `ponytail` (smallest change that fully solves it, short reply) and `caveman` (short blunt replies, small words).
   - UI work: `frontend-design`, plus `ui-ux` when it is a form, dialog, table, tab or notification.
   - JS -> TS conversion: `js-to-ts`. Database/RLS/RPC: `supabase` + `supabase-postgres-best-practices`.
   - Bugs: `systematic-debugging`. Before saying "done": `verification-before-completion`.
   - Vault notes: `obsidian-markdown`, `obsidian-notes`.
   - (Owner may add more here. Their original sentence ended after "such as".)
2. **When a task is finished:** (a) run `npm run lint`, `npm run typecheck`, `npm run build`; (b) update the Obsidian
   vault (edit the matching note, add a new note + link from `mainWeb3D.md` for new features); (c) commit and push
   to `dev` if git access allows. Say plainly what you could not run or push.
3. **Never** read, print or commit `secret/.env`. Never put `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` in a `VITE_*` var.
4. Frontend checks are UX, not security. Admin/delete/limit rules must live in Supabase policies/RPCs or `worker/index.js`.

## Architecture

```
Browser (Vite + React 19 + React Router 7)
  src/App.jsx          intro video -> AuthProvider -> AppContent (shell)
  |- /watch            VideoPage, rendered OUTSIDE the shell (no header/chat/overlays)
  |- shell: ThemeBackground, RandomImageOverlay, route-transition (keyed by pathname),
  |         ChatOverlay, Unlock3DEffect, CommentPostReaction
  `- lazy routes: /  /games/:gameId  /3d  /3d/:modelId  /anime  /anime/:id  /profile  /mods  (* -> main)
        | fetch /api/*  (Vite proxy in dev, vercel.json rewrite in prod)
Cloudflare Worker (worker/index.js, Hono)  ->  Gemini (stream NDJSON, RAG)  +  Supabase (service role)
Supabase: Auth, Postgres (profiles, comments, chat_messages, admins, kb_*), RPCs, Storage bucket `avatars`
```

### src map
| Path | What |
|---|---|
| `src/pages/` | route pages: `MainPage.jsx`, `games/`, `3d envir/` (folder name has a space), `anime/`, `profile/`, `mods/`, `videoPage/` |
| `src/componentsOverlay/` | `chat/` (ChatOverlay, ChatWindow, theme picker), `sign/`, `signinSuccess/`, `commentPost/`, `random/` |
| `src/shared/` | `PageComments.tsx`, `Hanger`, `ThemeBackground`, `ErrorBoundary`, `TurnPlaceholder`, `Unlock3DEffect.jsx/.css`, `reveal` |
| `src/diceGamble/` + `src/gamble/` | dice UI/outcomes; `GambleQuiz` (wrong answer calls `/api/delete-account`) |
| `src/store/` | zustand: `progressionStore` (completed games, secret theme, session unlock), `sceneStore` (pending 3D animation), `favoritesStore` |
| `src/lib/` | `supabaseClient`, `auth`, `avatar`, `gemini` (chat client), `rollDice`, `DiceImages` |
| `src/gamesData/`, `src/modsData/`, `src/animeData/` | content lists (edit data here, not in pages) |
| `src/three/animations.ts` | `ANIMATION_NAMES` - must match GLB clip names AND the Worker |
| `worker/index.js` | API: `/api/health`, `/api/chat`, `/api/delete-account`; flood guard + daily limits |
| `scripts/` | `update-anime-data.mjs` (AniList), `ingest_faq.js` (FAQ embeddings) |
| `public/` | `assets`, `backgrounds`, `data/anime.json`, `dice_images`, `gamble`, `hang`, `models` (GLB), `sounds`, `unity/<game-id>/` |
| `docs/superpowers/` | specs and plans |

### Key behaviours to not break
- **Chat commands** (`ChatWindow.jsx`): `/theme`, `/unlock3d`, `/0`..`/95` (gamble), `/idle /dance /wave /jump /sit`
  (need 3D unlocked), anything else goes to Gemini as a command. Commands are not saved to `chat_messages`.
- **Glitch overlay:** every command calls `commandFx()` -> window event `command-fx` -> `Unlock3DEffect.jsx`
  (colour from a hash of the command, red = denied). `/unlock3d` first unlock plays via the zustand store flip.
  The overlay is a portal to `document.body`; it dies if the page navigates to `/watch` (outside the shell), so
  `/6`..`/95` wait `COMMAND_FX_MS` (2900) in `DiceGamble.jsx` before navigating. Keep `OVERLAY_MS` (jsx) = CSS 2.8s.
- **Progression:** finishing any game unlocks `/3d` in that browser; all three games unlock the secret theme.
  `/unlock3d` is session-only. Browser-only, not authorization.
- **Comments:** `comments.section_id` = `main-page`, `game-one|two|three`, `anime-<id>`, `model:<id>`.
- **Dice:** 10 rolls/day (admins unlimited); score 95 -> `grant_gamble_admin`; score < 6 -> quiz.
- **Reduce-motion:** `App.css` disables motion inside `.app-shell`; portal/exempt effects live outside or have exemptions.
- **Code is mixed JS/TS** (`.jsx` + `.tsx`). Migration is partial; new shared code should be TS. No test runner:
  checks are lint + typecheck + build + manual browser test.
- No SQL migrations in the repo. DB changes are separate; tell the owner exactly what SQL to run.

### Commands
`npm run dev` (5173) - `npm run server` (Worker, 3001) - `npm run lint` (oxlint) - `npm run typecheck` - `npm run build` - `npm run preview`.

## Which model for which task

The owner can switch models mid-chat (and in Claude Code with `/model haiku|sonnet|opus`, or per subagent via its
`model:` field). **Judge each task and say so** ("this is Opus work" / "Haiku can do this") instead of silently
grinding. Default is Sonnet. Do not switch for small stuff - switching has a cost.

**Haiku (faster, cheaper) - mechanical, low-risk, well-specified:**
- renames, moving files, import fixes, simple JS -> TS conversions of small files
- lint/typecheck error cleanup with obvious fixes, formatting, adding comments/JSDoc
- adding entries to data lists (`gameDefinitions.ts`, `modList.ts`, `modelData.js`), placeholder content
- writing/updating Obsidian notes and README sections from code already read
- searching/grepping the codebase, summarising a file, reading logs, running the validation commands
- pure CSS tweaks (spacing, colours, sizes) with no logic

**Sonnet (default) - normal feature work:**
- new components/pages, glitch/animation tweaks, store changes, wiring events, routine bug fixes
- Supabase queries from the client, UI that touches several files

**Opus (smarter, slower) - hard, risky or design-heavy:**
- security and permissions: RLS policies, admin grants, `delete-account`, auth/session flow, CORS, rate limits
- schema/RPC/migration design, Worker API changes, RAG/embedding changes
- bugs Sonnet failed to fix twice, race conditions, anything that "only breaks sometimes"
- big refactors across many files, the JS -> TS migration plan for tricky modules, architecture decisions
- Three.js/GLB pipeline problems, performance investigations
- reviewing a finished feature end to end before it goes to `main`

Rule of thumb: wrong answer is cheap to spot and undo -> Haiku. Wrong answer could leak data, delete accounts or
silently corrupt state -> Opus. When delegating to a subagent, give it the cheapest model that fits and review its diff.

## Style for replies
Short. Say what changed, which files, what to run, what was not verified. No long recaps.
