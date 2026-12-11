# EllenBot Animated Link 3D

## Purpose

This is a React 19 + Vite 8 single-page app for a personal game/anime/3D site.
The current features are:

- Supabase email/password, OAuth, profiles, comments, chat history, limits, and account operations
- React Router routes for games, anime, models, profiles, mods, and standalone media
- Gemini chat through a Hono Cloudflare Worker, with streamed NDJSON and FAQ RAG
- Zustand browser progression, 3D animation, and anime-favorite state
- Three.js GLB viewers
- Unity WebGL iframe pages
- A five-die gamble with signed-in RPC roll decisions and account consequences

Start with [README.md](./README.md), then inspect the implementation path for the
area being changed. Use the scoped [.claude/rules/](./.claude/rules/) files.

## Repo state and editing rules

- The normal working branch is `dev`; do not merge or push to `main`.
- Inspect `git status` before editing. Preserve unrelated work; the existing
  `.github/bot/` directory is an example of unrelated work.
- Make the smallest complete change and preserve existing route reloads and
  browser behavior.
- New reusable code should be TypeScript. Existing `.jsx` files can remain JSX.
- Put reusable content in data modules:
  [src/gamesData/gameDefinitions.ts](./src/gamesData/gameDefinitions.ts),
  [src/modsData/modList.ts](./src/modsData/modList.ts),
  [src/pages/3d envir/modelData.js](./src/pages/3d%20envir/modelData.js),
  and [public/data/anime.json](./public/data/anime.json).
- Never open, print, edit, log, or commit `secret/.env`.
- Never put `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or an account
  deletion/admin secret in browser code or a `VITE_*` variable.
- No database migrations are stored here. Give the owner exact SQL for Supabase
  when RLS, tables, policies, or RPCs change; then keep frontend/Worker assumptions
  synchronized.

## Stack and commands

```text
React 19.3 / React Router 7.18
Vite 8.3 / TypeScript 7
Zustand 5
Three.js 0.187
Supabase JS 2.119
Hono 4 / Cloudflare Wrangler 4
Google Generative AI SDK
Oxlint
```

```powershell
npm install
npm run dev         # Vite, http://localhost:5173
npm run server      # Wrangler, http://localhost:3001
npm run lint
npm run typecheck
npm run build
npm run preview
```

Vite reads environment variables from `envDir: "secret"` and proxies `/api` to
the local Worker. [vite.config.js](./vite.config.js) also allows dev-tunnel hosts.
[vercel.json](./vercel.json) rewrites `/api/:path*` to the deployed Worker and all
other routes to `index.html`.

## Entry and navigation map

| Area | Read/edit |
| --- | --- |
| App shell, intro, lazy routes | [src/App.jsx](./src/App.jsx), [src/main.jsx](./src/main.jsx) |
| Auth state | [src/auth/AuthProvider.tsx](./src/auth/AuthProvider.tsx), [src/auth/AuthContext.ts](./src/auth/AuthContext.ts) |
| Supabase/Auth clients | [src/lib/supabaseClient.ts](./src/lib/supabaseClient.ts), [src/lib/auth.ts](./src/lib/auth.ts) |
| Gemini browser client | [src/lib/gemini.ts](./src/lib/gemini.ts) |
| Zustand stores | [src/store/](./src/store/) |
| Route pages | [src/pages/](./src/pages/) |
| Chat/sign-in/comment overlays | [src/componentsOverlay/](./src/componentsOverlay/) |
| Shared comments/theme/loading/Hanger | [src/shared/](./src/shared/) |
| Dice/gamble | [src/diceGamble/](./src/diceGamble/), [src/gamble/](./src/gamble/) |
| Worker API | [worker/index.js](./worker/index.js), [wrangler.toml](./wrangler.toml) |
| Static generation tools | [scripts/update-anime-data.mjs](./scripts/update-anime-data.mjs), [scripts/ingest_faq.js](./scripts/ingest_faq.js) |

## App shell and routes

[src/App.jsx](./src/App.jsx) renders the intro until it is skipped/finished.
After the intro it wraps [src/auth/AuthProvider.tsx](./src/auth/AuthProvider.tsx)
around the app. Route pages are lazy-loaded.

| Route | Implementation |
| --- | --- |
| `/` | [src/pages/MainPage.jsx](./src/pages/MainPage.jsx) |
| `/games/:gameId` | [src/pages/games/GamePage.jsx](./src/pages/games/GamePage.jsx) |
| `/3d` | [src/pages/3d envir/ThreeDPage.jsx](./src/pages/3d%20envir/ThreeDPage.jsx) |
| `/3d/:modelId` | [src/pages/3d envir/ThreeDModelPage.jsx](./src/pages/3d%20envir/ThreeDModelPage.jsx) |
| `/anime` | [src/pages/anime/AnimeUpdatesPage.jsx](./src/pages/anime/AnimeUpdatesPage.jsx) |
| `/anime/:id` | [src/pages/anime/AnimeInfoPage.jsx](./src/pages/anime/AnimeInfoPage.jsx) |
| `/profile` | [src/pages/profile/ProfilePage.jsx](./src/pages/profile/ProfilePage.jsx) |
| `/mods` | [src/pages/mods/ModsPage.tsx](./src/pages/mods/ModsPage.tsx) |
| `/watch?src=<same-origin-path>&type=video\|image&forced=1` | [src/pages/videoPage/VideoPage.jsx](./src/pages/videoPage/VideoPage.jsx) |

Unknown routes render the main page. `/watch` is intentionally outside the normal
shell: it has no AuthProvider, header, chat, theme, comments, or glitch overlay.
Keep that route standalone and restrict `src` to same-origin absolute paths.

## State ownership

### Progression

[src/store/progressionStore.ts](./src/store/progressionStore.ts) persists this
browser's:

- `completedGames` in `localStorage` key `ellen-progression`
- `secretThemeUnlocked`
- `sessionUnlocked` only for the current tab/session

`selectThreeDUnlocked` is true for `sessionUnlocked` or for any completed game.
The store is UX/progression state; it is not account authorization.

Finishing a game requires [src/pages/games/GamePage.jsx](./src/pages/games/GamePage.jsx)
to validate both `event.origin === window.location.origin` and
`event.source === iframe.contentWindow` before calling `completeGame`.

Completing all three game IDs is represented by `selectSecretThemeUnlocked`,
but no current UI uses that selector automatically. `/theme` calls
`unlockSecretTheme` directly.

### Scene and animation

[src/store/sceneStore.ts](./src/store/sceneStore.ts) stores one pending
`AnimationName` selected by chat. Valid names in
[src/three/animations.ts](./src/three/animations.ts) are `idle`, `dance`, `wave`,
`jump`, and `sit`.

Current implementation gap: ChatWindow writes `pendingAnimation`, but
[ModelViewer.jsx](./src/pages/3d%20envir/ModelViewer.jsx) does not currently
subscribe to or play clips from that store. Do not describe chat animation as
working until that viewer connection and GLB clip playback exist.

### Other state

[src/store/favoritesStore.ts](./src/store/favoritesStore.ts) stores anime IDs
only in `ellen-anime-favorites`, newest first. It validates persisted entries
and keeps unknown IDs as data IDs rather than fetching or storing metadata.

[src/auth/AuthProvider.tsx](./src/auth/AuthProvider.tsx) restores and validates
the Supabase session, expires it after 48 hours, checks every 5 minutes, and
queries `is_admin` through the database.

## Supabase and auth

Supabase is created in [src/lib/supabaseClient.ts](./src/lib/supabaseClient.ts)
with persistent sessions and auto-refresh. [src/auth/AuthProvider.tsx](./src/auth/AuthProvider.tsx)
owns `session`, `user`, `authReady`, and `isAdmin`.

Expected data:

```text
profiles
comments
chat_messages
admins
kb_documents
kb_chunks
```

Expected RPCs used by the app:

```text
is_admin
dice_rolls_left
consume_dice_roll
grant_gamble_admin
consume_chat_message_limit
delete_my_account
match_kb_chunks
```

Stable comment `section_id` values:

| Surface | Value |
| --- | --- |
| Main page | `main-page` |
| Games | `game-one`, `game-two`, `game-three` |
| Anime | `anime-<AniList id>` |
| 3D model | `model:<model id>` |

[src/shared/PageComments.tsx](./src/shared/PageComments.tsx) sends only
`section_id` and `body`. Database defaults/triggers/policies/RPC behavior must
set `user_id`, author snapshots, and admin status. UI deletion checks are only
UX; database RLS must enforce owner/admin deletion.

Profile pictures must be PNG/JPG/WebP and at most 2 MB. Avatar URLs are
sanitized in [src/lib/avatar.ts](./src/lib/avatar.ts); only the public Supabase
avatar bucket or same-origin `/` URLs are accepted.

## Chat and Worker

[src/componentsOverlay/chat/ChatWindow.jsx](./src/componentsOverlay/chat/ChatWindow.jsx)
loads the newest 50 `chat_messages` for the signed-in user and clears history
through Supabase RLS.

[src/lib/gemini.ts](./src/lib/gemini.ts) sends the signed-in access token,
message, and last 10 browser history entries to `/api/chat`. The Worker returns
NDJSON events: `token`, `done`, and `error`.

[worker/index.js](./worker/index.js):

- validates Supabase bearer tokens with the service-role Supabase client
- rejects messages longer than 500 characters
- sends at most 7 prepared history turns and 1000 characters per turn to Gemini
- uses normal-message output cap 100 tokens and command output cap 300
- applies a 30-request/15-minute isolate IP map to normal chat
- applies `consume_chat_message_limit(p_user_id)` for every allowed request,
  including commands
- exempts slash-containing messages from the IP map
- retrieves up to 4 FAQ chunks at threshold `0.3` using 768-dimensional
  `gemini-embedding-001` embeddings
- only stores ordinary messages, not slash commands, in `chat_messages`
- supports the Gemini `playAnimation` tool for the five shared animation names

The browser recognizes slash commands locally. Current command behavior:

- `/theme`: unlock the secret theme and dispatch the glitch effect
- `/unlock3d`: unlock 3D for the tab session
- `/0` through `/95`: dispatch `gamble-score`
- `/idle`, `/dance`, `/wave`, `/jump`, `/sit`: trigger only if 3D is unlocked
- unknown/locked commands: show denied or fallback UI and dispatch the relevant
  effect

Every command branch should call `commandFx()` unless it deliberately denies
or reports an invalid command. Red is `{ hue: 0 }`.

When a command navigates to `/watch`, wait 2900 ms after dispatching the glitch
effect. The overlay timing constants must remain aligned:

- overlay: 2800 ms
- button: 3600 ms
- `/watch` command delay: 2900 ms

The one global effect is in [src/shared/Unlock3DEffect.jsx](./src/shared/Unlock3DEffect.jsx)
and mounted once in [src/App.jsx](./src/App.jsx). It is portaled to `document.body`
and must keep `pointer-events: none`.

## Dice and gamble

[src/diceGamble/DiceGamble.jsx](./src/diceGamble/DiceGamble.jsx):

- signed-out visitors use UTC-day key `diceGambleDailyRolls` in localStorage
- signed-in non-admins use `dice_rolls_left` and `consume_dice_roll`
- admins are unlimited
- five dice cover totals 5-100
- browser guests/admins roll locally; signed-in non-admin totals come from the database
- browser cooldown mode remembers exact totals for 10 rolls
- `/0`-`/95` is a spoofable display command, not a server reward mechanism
- outcome ranges and media are in [src/diceGamble/outcomes.js](./src/diceGamble/outcomes.js)
- `?roll=27` forces a local test total only in Vite development mode

[src/gamble/GambleQuiz.jsx](./src/gamble/GambleQuiz.jsx) opens for totals below 6.
Wrong answers, timeout, or quitting call `delete_my_account()` once per quiz.
The RPC decides whether to demote an admin or delete a normal account.

Do not weaken or bypass these database consequences in UI code.

## 3D and media

- model catalog: [src/pages/3d envir/modelData.js](./src/pages/3d%20envir/modelData.js)
- GLB files: [public/models/](./public/models/)
- thumbnails: optional `thumbnail` property in model data
- current GLB: `public/models/smoll_ellen.glb`
- Three.js loader: [src/pages/3d envir/ModelViewer.jsx](./src/pages/3d%20envir/ModelViewer.jsx)
- loader and orbit controls pause rendering when hidden or outside the viewport

The `/3d` catalog is gated by `selectThreeDUnlocked`. The direct
`/3d/:modelId` page does not currently re-check that selector, so preserve this
distinction unless the route-level access behavior is deliberately changed.

Use same-origin absolute media URLs for `/watch`. `/watch` rejects paths that
are not `/...`, contain `\\`, or start with `//`. Forced videos disable normal
pause/close behavior and images return home after 1 second.

## Games and Unity

Definitions live in [src/gamesData/gameDefinitions.ts](./src/gamesData/gameDefinitions.ts).
Unity builds belong at `public/unity/<game-id>/index.html`.

[src/pages/games/GamePage.jsx](./src/pages/games/GamePage.jsx) detects builds only
when the HTML contains `createUnityInstance`. It accepts completion posts shaped
as `{ type: 'game-complete' }` only after origin and iframe source validation.

## Anime

[src/animeData/animeSource.js](./src/animeData/animeSource.js) is the only loader
for [public/data/anime.json](./public/data/anime.json). It normalizes data,
collapses seasons with `seasonGroupId`, and exposes seasons oldest first.

The catalog supports title/alt-title search and 20-item paging. Favorites are
browser-local and are not Supabase-synchronized.

Refresh data:

```powershell
node scripts/update-anime-data.mjs
node scripts/update-anime-data.mjs --count 500
node scripts/update-anime-data.mjs --episodes-only
```

FAQ vectors:

```powershell
node scripts/ingest_faq.js
```

## Environment

Browser-safe variables:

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

Set deployed server values with Wrangler secrets, not `VITE_*` or source files.

## Scoped rules

Before editing, load the matching rule:

- [.claude/rules/security.md](./.claude/rules/security.md): Worker, auth,
  Supabase, profile, comments, gamble/dice, CORS, account deletion
- [.claude/rules/glitch-effect.md](./.claude/rules/glitch-effect.md): chat,
  `App.jsx`, Unlock3DEffect, and `/watch` navigation
- [.claude/rules/workflow.md](./.claude/rules/workflow.md): validation and finish steps
- [.claude/rules/model-delegation.md](./.claude/rules/model-delegation.md): agent split

Security and database changes require a slow review and an exact SQL handoff.
No SQL migration directory exists in this repository.

## Validation

Run all relevant checks:

```powershell
npm run lint
npm run typecheck
npm run build
```

There is no test runner. Manually verify behavior touched by the change:

- direct routes, lazy loading, unknown routes, intro, skip, `/watch`
- signed-out/signed-in auth, OAuth, confirmation, profile/avatar
- comments, live profile joins, and delete permissions
- chat history, streaming, limits, command branches, and animation behavior
- game completion origin/source checks and 3D unlock
- model loading, GLB clipping, orbit controls, and viewport visibility
- anime search, season tabs, favorites, and comment sections
- dice limits, media outcomes, and destructive quiz consequences

## Finish

1. Confirm the branch and review `git status`.
2. Run lint, typecheck, and build. Report real output.
3. Update README/specs/docs only if behavior changed.
4. Update `C:\z-Vault\mainWeb3D\` when the feature or workflow changed.
5. Commit and push `dev` if GitHub access is available. Do not merge or deploy.
6. Final response: summarize changes, list changed files, and state what was
   not browser/deployment verified.
