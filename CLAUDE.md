# CLAUDE.md - EllenBot Animated Link 3D

This repository is a React 19/Vite 8 single-page app with Supabase authentication
and data services, a Hono API in a Cloudflare Worker, Gemini streaming chat and
RAG, a Three.js 3D gallery, Unity WebGL games, and browser-local progression.

Read `README.md` before broad or unfamiliar changes. Read only the `.claude/rules/`
files whose `paths:` match the files you edit; the project-specific exceptions
are more important than generic React or Supabase conventions.

## Repository and deployment

- GitHub: `github.com/hafidgros123/mainWeb3D`
- Work on branch `dev`. `main` and `dev` share the app build, but the production
  Vercel domain `nomnomjaws.vercel.app` serves `dev`.
- Do not merge to `main` or push/deploy unless the owner explicitly asks.
- Obsidian project vault: `C:\z-Vault\mainWeb3D\`; project hub:
  `C:\z-Vault\mainWeb3D\mainWeb3D.md`.
- `.claude/README.md` is the index for project rules, subagents, and commands.
- Vite runs on port `5173`. The Worker runs locally on port `3001`.
- Vite proxies `/api` to `http://localhost:3001`.
- Vercel rewrites `/api/:path*` to the deployed Worker and all other routes to
  `index.html`.
- The app is SPA-routed; preserve direct URL and reload behavior for every route.

## Architecture

```text
Browser
  React/Vite SPA
  AuthProvider -> Supabase Auth/Postgres/Storage
  Zustand stores -> localStorage or in-memory tab state
  React Router routes
  /api requests -> Vite proxy or Vercel rewrite

Cloudflare Worker (Hono)
  JWT validation -> Supabase Auth
  service-role Supabase client
  Gemini chat/model tools
  Gemini embeddings -> Postgres match_kb_chunks RPC

Supabase
  Auth, profiles, comments, chat_messages, admins, kb_chunks, RPC functions
  public avatars storage bucket
```

The browser may access public Supabase configuration and the publishable key.
It must never contain or receive a Supabase service-role key or Gemini API key.
Server-only authorization and data mutation belong in Supabase policies/RPCs or
`worker/index.js`, never in React state or route checks.

## Entry points and route shell

- `src/main.jsx`: React root and `BrowserRouter`.
- `src/App.jsx`: intro video, `AuthProvider`, route shell, lazy routes, global
  overlays, and `/watch` bypass behavior.
- `src/App.css` and `src/index.css`: global shell and page styling.
- `/watch` is intentionally rendered outside the normal `.app-shell`. It has no
  header, chat, theme background, or glitch overlay.

Lazy route map:

| Route | Implementation |
| --- | --- |
| `/` | `src/pages/MainPage.jsx` |
| `/games/:gameId` | `src/pages/games/GamePage.jsx` |
| `/3d` | `src/pages/3d envir/ThreeDPage.jsx` |
| `/3d/:modelId` | `src/pages/3d envir/ThreeDModelPage.jsx` |
| `/anime` | `src/pages/anime/AnimeUpdatesPage.jsx` |
| `/anime/:id` | `src/pages/anime/AnimeInfoPage.jsx` |
| `/profile` | `src/pages/profile/ProfilePage.jsx` |
| `/mods` | `src/pages/mods/ModsPage.tsx` |
| `/watch` | `src/pages/videoPage/VideoPage.jsx` |

Unknown routes fall back to the main page. Route-level Suspense and
`ErrorBoundary` behavior should remain consistent across new routes.

## Source map

| Path | Responsibility |
| --- | --- |
| `src/auth/` | Supabase session context, 48-hour validation window, refresh/lifecycle handling |
| `src/lib/` | Supabase client, browser auth, avatar, Gemini API, and dice helpers |
| `src/store/` | Zustand progression, scene handoff, and anime favorites stores |
| `src/pages/` | Route-level UI; keep reusable logic in shared modules |
| `src/componentsOverlay/` | Chat, sign-in, sign-in success, comments reaction, and random-image overlays |
| `src/shared/` | Reusable comments, themes, hanging UI, placeholders, errors, reveals, and glitch effect |
| `src/gamesData/` | Unity/game catalog and game IDs |
| `src/diceGamble/` | Dice client, outcomes, and day/roll handling |
| `src/gamble/` | Gamble quiz questions and consequences |
| `src/animeData/` | Anime source/type helpers |
| `src/modsData/` | Mod recommendation catalog |
| `src/three/` | Shared Three.js animation names and type guards |
| `worker/index.js` | Hono API, auth, CORS, chat, RAG, and limits |
| `scripts/` | AniList refresh and FAQ embedding ingestion |
| `public/` | Static media, themes, anime JSON, dice/gamble assets, GLBs, and Unity builds |
| `docs/superpowers/` | Dated specs and implementation plans |

Prefer content in data modules under `src/*Data/` or generated files under
`public/data/`, not hard-coded in route components. New shared code should be
TypeScript. Existing mixed `.js/.jsx/.ts/.tsx` code should only be converted when
the task is intentionally a migration or needs types to prevent a bug.

## State ownership

Zustand state in `src/store/` is intentionally split by lifetime:

- `progressionStore.ts`
  - persists `completedGames` and `secretThemeUnlocked` in `localStorage`
  - keeps `sessionUnlocked` as in-memory/tab state
  - derives 3D and secret-theme unlocks from completed games
- `sceneStore.ts`
  - transfers a chat-selected animation to the active 3D viewer
  - is ephemeral; use `pendingAnimation`, trigger, and clear as one handoff
- `favoritesStore.ts`
  - stores anime favorites in the `ellen-anime-favorites` browser key
  - validates stored entries because browser storage is untrusted

Do not interpret these browser unlock flags as account authorization. Protected
API actions and account state must be enforced by Supabase or the Worker.

## Authentication and profiles

`src/auth/AuthProvider.tsx` owns the application session state:

- restores Supabase sessions and validates the user with `auth.getUser()`
- signs out sessions older than 48 hours
- exposes `session`, `user`, `authReady`, and `isAdmin`
- asks the public `is_admin` RPC for admin state
- subscribes to Supabase auth changes and refreshes state periodically

Use `useAuth`/`AuthContext` for UI state. Use `supabase.rpc()` or Supabase
policies/RPCs for authorization-sensitive operations. Profile fields are
`username`, `description`, `avatar_url`, and optional admin-only `title`.
Avatar uploads are PNG/JPG/WebP, public under `avatars`, and currently limited
to 2 MB in the browser.

## Supabase data conventions

Shared tables and conventions used across the app:

- `profiles`: public profile data; keyed by auth user ID
- `comments`: app comments; `section_id` identifies the surface
- `chat_messages`: signed-in chat history
- `admins`: database-backed admin state
- `kb_chunks`: FAQ content and 768-dimensional embeddings
- `dice_rolls_left` / `consume_dice_roll`: signed-in dice limits
- RPCs: `is_admin`, `dice_rolls_left`, `consume_dice_roll`,
  `grant_gamble_admin`, `consume_chat_message_limit`, `match_kb_chunks`

`comments.section_id` must remain stable:

| Surface | Value |
| --- | --- |
| Main page | `main-page` |
| Games | `game-one`, `game-two`, `game-three` |
| Anime | `anime-<AniList id>` |
| 3D model | `model:<model id>` |

There are no SQL migrations in this repository. Database/RLS/RPC changes require
the owner to run the exact SQL in Supabase. State the required SQL explicitly
and keep frontend and Worker assumptions synchronized.

## Chat and command behavior

`src/componentsOverlay/chat/ChatWindow.jsx` is the command front end:

- signed-in users load and can clear the latest 50 chat turns
- normal text goes through `src/lib/gemini.ts` to `POST /api/chat`
- command-like messages are handled locally and are not stored in
  `chat_messages`
- `/theme` unlocks the secret theme
- `/unlock3d` unlocks 3D for the current tab/session
- `/0` through `/95` dispatches a gamble score event
- `/idle`, `/dance`, `/wave`, `/jump`, `/sit` require 3D progression and
  hand off through `sceneStore`

The Worker strips recognized slash commands for Gemini, uses up to seven history
turns, streams NDJSON frames (`token`, `done`, `error`), and optionally retrieves
RAG context through `match_kb_chunks`. Gemini tool `playAnimation` uses
`src/three/animations.ts`; the exact exported names must match Worker declarations
and GLB clip names.

Every chat command branch should call `commandFx()` unless the branch deliberately
denies or reports an invalid command. Red (`hue: 0`) means denied.

## 3D, games, and media invariants

- `/3d` is gated in the browser. Completing any game unlocks `/3d`;
  completing all three unlocks the secret theme.
- `/unlock3d` is session-only and is not authorization.
- Game catalog entries live in `src/gamesData/gameDefinitions.ts`.
- Unity builds live at `public/unity/<game-id>/index.html`.
- Game completion messages must verify both `event.origin` and `event.source`
  against the expected iframe before updating progression.
- Model catalog entries live in `src/pages/3d envir/modelData.js`; GLBs live in
  `public/models/`.
- `ModelViewer.jsx` loads GLBs with Three.js, supports orbit controls, and must
  preserve visibility/tab-hidden rendering pauses.
- `/watch?src=<same-origin-path>&type=video|image&forced=1` is a full-screen
  media route. `src` must remain a same-origin absolute path.
- The glitch overlay is mounted once by `App.jsx` and rendered through a portal
  to `document.body`. It is timing-sensitive and must stay outside the route
  transform. `/watch` destroys the normal overlay, so navigation after a command
  waits about `2900 ms` before changing route.
- Keep `OVERLAY_MS` in JSX aligned with the 2.8-second CSS animation.
- `Unlock3DEffect` must not block clicks and must not be removed by the global
  reduce-motion rule.

## Dice, gamble, and account deletion

- Signed-in dice limits come from Supabase RPCs.
- Signed-out users get a UTC browser-local daily limit.
- Admin rolls are unlimited by server/database behavior.
- Dice media and ranges live in `src/diceGamble/outcomes.js`.
- A real roll of `94` or `95` calls `grant_gamble_admin`; the database only agrees if it rolled that number itself
  for the user in the last 2 minutes (the roll happens in `consume_dice_roll`). Chat commands never grant admin.
- Scores below `6` open `GambleQuiz.jsx`; a wrong answer, timeout or quit calls the
  Supabase RPC `delete_my_account()` once per quiz (admin -> becomes a normal user and loses the
  title; normal user -> account deleted; a repeat within 30s of a demotion is ignored).
- `delete_my_account()` is destructive (SQL lives in Supabase, not in the repo). Treat changes
  to thresholds, quiz consequences, admin grants, or deletion as security work.
- Chat/dice scores and browser flags are not sufficient backend authorization.

## Anime and static content

- Anime catalog data is `public/data/anime.json`.
- Refresh it with `node scripts/update-anime-data.mjs` or the project's npm
  equivalent if added.
- Seasons use `seasonGroupId`; a group generally has one catalog card and an
  anime detail page with linked season tabs.
- Favorites are browser-only and persisted in `ellen-anime-favorites`.
- AniList scripts and FAQ ingestion require their own environment credentials;
  never add secrets to source or static data.

## Environment and secrets

Create `secret/.env` locally. Vite reads `envDir: 'secret'`.

Browser variables:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_API_BASE_URL=
```

Server/Worker variables:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=
ALLOWED_ORIGIN=http://localhost:5173
```

Never read, print, log, commit, or rename `secret/.env`. Never place
`SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` in a `VITE_*` variable.
Prefer Worker secrets in Wrangler for deployed server credentials.

## Change workflow

1. Inspect the existing implementation and matching scoped rule before editing.
2. Determine whether the change is UI, state, auth/database, Worker, Three.js,
   or static data; keep the data and authorization layer out of UI components.
3. Use the smallest complete change. Do not add abstractions or dependencies
   unless they remove a real recurring problem.
4. New behavior should update directly related documentation/spec files.
5. Use the existing names and conventions before introducing aliases or renames.
6. Frontend behavior should still work for signed-out users unless the feature
   explicitly requires authentication.
7. Keep route, comment, chat, game, dice, animation, and `/watch` invariants intact.

For database/RLS/RPC, auth/session, delete-account, CORS, rate-limit, or gamble
security changes, this is Opus-level work. Tell the owner to switch to Opus or
use `opus-reviewer` before editing. Do not weaken server-side authorization.

## Validation

There is no test runner in the project. Run the complete relevant checks:

```powershell
npm run lint
npm run typecheck
npm run build
```

Also perform a manual browser check for changed behavior:

- intro/skip and `/watch`
- signed-out, sign-in, profile, and auth expiration
- route navigation and direct loads
- chat commands and saved chat history
- comments and admin actions
- game completion and 3D unlock
- 3D model loading, animation, visibility, and orbit controls
- anime search/favorites/detail
- dice limits and destructive quiz consequences when relevant

Report real command results and any browser or deployment check that was not run.
Do not claim success from lint alone.

## Finish

Before finishing a repository task:

1. Run lint, typecheck, and build.
2. Update directly related docs/specs.
3. Update the Obsidian vault note for the affected feature; add a new linked
   note for a new feature.
4. Commit and push to `dev` if git/GitHub access allows.
5. State exactly what changed, which files changed, and what was not verified.
