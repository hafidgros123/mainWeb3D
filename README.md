# EllenBot Animated Link 3D

A personal React/Vite website that combines a themed game hub, Supabase accounts,
comments and profiles, a Gemini-powered Ellen chat bot, an anime catalog, a
dice gamble, and Three.js model viewers.

This document describes the code that exists in the repository. It is intended
to give humans and coding agents enough context to make changes safely.

## At a glance

- React 19 + React Router 7
- Vite 8
- Three.js 0.187 with `GLTFLoader` and `OrbitControls`
- Zustand with browser persistence
- Supabase Auth, Postgres, RPC functions, Storage, and public avatars
- Hono running in a Cloudflare Worker
- Google Gemini with streaming NDJSON responses and optional FAQ RAG
- Oxlint and TypeScript type checking

## Main features

### Site shell

- `src/App.jsx` is the application entry shell.
- An intro video is shown before the rest of the app; it can be skipped.
- The app wraps route content in `AuthProvider`, lazy-loads route pages, and
  renders the global chat, theme picker, sign-in UI, random image overlay, and
  comment reactions outside the route content.
- Unknown routes fall back to the main page.

### Account and profile system

- Supabase Auth is initialized in `src/lib/supabaseClient.ts`.
- `AuthProvider` restores and validates sessions, checks expiration, refreshes
  auth state, and reads the admin state through the public `is_admin` RPC.
- Email/password, magic links, password reset, and the OAuth providers
  implemented by `SignIn.jsx` are supported; browser-side provider behavior is
  in `src/lib/auth.ts`.
- A profile contains `username`, `description`, `avatar_url`, and an optional
  admin-only `title`.
- Avatars are uploaded to the public Supabase `avatars` bucket. The browser
  only accepts PNG, JPG, and WebP files up to 2 MB.
- Admin status and delete/comment permissions must be enforced by Supabase
  policies and RPCs; the frontend checks are not security boundaries.

### Comments

`src/shared/PageComments.tsx` is the shared comments component used by the main
page, games, anime entries, and 3D models.

The `comments.section_id` convention is:

| Content | `section_id` |
| --- | --- |
| Main page | `main-page` |
| Game | `game-one`, `game-two`, `game-three` |
| Anime | `anime-<AniList id>` |
| 3D model | `model:<model id>` |

Comments join live profile data, show an admin badge, support deleting your own
comment, and let database-verified admins delete any comment.

### Ellen chat

- `ChatWindow.jsx` loads the latest 50 stored turns for the signed-in user.
- `src/lib/gemini.ts` sends chat messages and history to `/api/chat` with the
  Supabase access token.
- Responses are streamed as newline-delimited JSON (`token`, `done`, `error`)
  and rendered token-by-token.
- Normal messages are stored in `chat_messages`; command-like messages are not
  stored.
- `worker/index.js` validates the user, applies an isolate-level IP flood guard
  and a Postgres-backed daily limit, builds Gemini history, and streams the
  response back.
- FAQ chat can retrieve up to four relevant FAQ chunks using Gemini embeddings
  and the `match_kb_chunks` RPC. `kb_chunks.embedding` is a 768-dimensional
  vector.
- Commands are recognized when a `/word` appears at the start or in the text:
  - `/unlock3d` unlocks the 3D route for the current session.
  - `/theme` unlocks the secret theme.
  - `/0` through `/95` dispatches a dice gamble result.
  - `/idle`, `/dance`, `/wave`, `/jump`, `/sit` trigger 3D animations after 3D
    access is unlocked.

Gemini tool calls for `playAnimation` are also supported. The frontend and
Worker share `src/three/animations.ts` and `ANIMATION_NAMES`.

### Game progression

`src/store/progressionStore.ts` stores:

- `completedGames` in `localStorage`
- `secretThemeUnlocked` in `localStorage`
- `sessionUnlocked` only for the lifetime of the tab session

Finishing any game unlocks `/3d` permanently on that browser. Completing all
three games unlocks the secret theme. `/unlock3d` grants only a session
unlock. These are UX/progression controls, not account authorization.

Game definitions live in `src/gamesData/gameDefinitions.ts`. Unity WebGL builds
are expected at `public/unity/<game-id>/index.html`. The game iframe can mark a
game complete by posting:

```js
window.parent.postMessage(
  { type: 'game-complete' },
  window.location.origin,
)
```

The code verifies both `event.origin` and `event.source` before marking it
complete.

### Dice gamble

`src/diceGamble/DiceGamble.jsx` provides the daily dice system. Signed-in users
use `dice_rolls_left` and `consume_dice_roll`; signed-out guests use a
browser-local daily counter. Admins are unlimited.

Result ranges and media are configured in `src/diceGamble/outcomes.js`. A low
result opens `GambleQuiz.jsx`, whose wrong answer or timeout calls the Supabase
RPC `delete_my_account()` once per quiz. The database decides: an admin becomes a
normal user (title and admin badges removed), a normal user's account is deleted,
and a repeat call within 30 seconds of a demotion is ignored. Each event is written
to `public.security_log`.

### 3D gallery

- `/3d` is a gated model catalog.
- Model entries are declared in `src/pages/3d envir/modelData.js`.
- GLB files belong in `public/models/`.
- `ModelViewer.jsx` loads GLB data with Three.js, centers and resizes the
  model, supports orbit controls and auto-rotation, and pauses rendering when
  the canvas is not visible or the tab is hidden.
- `ModelPreview.jsx` provides catalog previews.
- `useSceneStore` carries a pending chat-triggered animation to the 3D page.

The site currently includes `smoll_ellen.glb`; all 3D clip names must match
`idle`, `dance`, `wave`, `jump`, and `sit`.

### Anime catalog

- `/anime` loads `public/data/anime.json`.
- `/anime/:id` shows a single anime and linked seasons.
- Anime and seasons are updated from AniList with
  `scripts/update-anime-data.mjs`.
- Favorite anime IDs are stored only in the `ellen-anime-favorites`
  `localStorage` key.
- The favorites are client-side only; the store is ready to be replaced by
  Supabase later.
- Season groups are represented by `seasonGroupId`; the catalog shows one
  representative card per group and exposes its seasons on the detail page.

### Video and media route

`/watch?src=/path&type=video|image&forced=1` renders `/watch` media in a full
screen player. The `src` must be a same-origin absolute path. Forced content
cannot normally be paused or closed until it ends.

## Routes

| Route | Page |
| --- | --- |
| `/` | Main menu and FAQ |
| `/games/:gameId` | Unity/game detail or placeholder |
| `/3d` | Gated 3D model catalog |
| `/3d/:modelId` | Three.js model viewer and comments |
| `/anime` | Anime search and favorites |
| `/anime/:id` | Anime detail and season tabs |
| `/profile` | Supabase profile editor |
| `/mods` | Mod recommendations |
| `/watch` | Full-screen video/image route |

Route pages are lazy-loaded in `src/App.jsx`.

## Project layout

```text
src/
  App.jsx                  App shell, intro, routes, global overlays
  main.jsx                 React DOM and BrowserRouter bootstrap
  auth/                    Auth context and provider
  componentsOverlay/       Chat, sign-in, comments, random overlays
  diceGamble/              Dice UI, outcomes, and gamble quiz
  gamble/                  Gamble quiz questions and styles
  gamesData/               Game catalog definitions
  lib/                     Auth, avatar, Gemini, and Supabase clients
  modsData/                Mod recommendation catalog
  pages/                   Route-level React components
  shared/                  Reusable comments, theme, hanger, and errors
  store/                   Zustand persisted/session stores
  three/                   Shared 3D animation name definitions
  animeData/               AniList JSON loader and season grouping

worker/
  index.js                 Hono API, auth, chat, RAG, limits, and deletion

public/
  assets/                  UI and character images
  backgrounds/             Theme backgrounds
  data/anime.json          Generated anime catalog
  dice_images/             Dice animation frames
  gamble/                  Gamble result media
  models/                  GLB 3D models
  sounds/                  Success/fail audio
  unity/                   Optional Unity WebGL builds

scripts/
  update-anime-data.mjs    AniList catalog refresh
  ingest_faq.js            Gemini FAQ embeddings into Supabase
  ellenbot_faq_rag_revised.jsonl

docker/
  Dockerfile               Frontend/API container targets
  docker-compose.yml       Local/VPS compose setup
  .env.docker.example
```

## Environment variables

Create `secret/.env` for Vite and local Wrangler:

```env
# Browser-safe Supabase public configuration
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=

# Worker/Supabase server secrets
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=

# Optional Worker CORS origins, comma separated
ALLOWED_ORIGIN=http://localhost:5173

# Optional separately hosted Worker URL, no trailing slash
# VITE_API_BASE_URL=
```

Rules:

- Never put `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` in a `VITE_*` variable.
- `ALLOWED_ORIGIN` is read by `worker/index.js` and not exposed to the browser.
- Without `VITE_API_BASE_URL`, chat requests use `/api` and rely on Vite proxy,
  Vercel rewrites, or another reverse proxy.
- `GEMINI_MODEL` must be a model available to the configured API key.

`secret/` is intentionally gitignored.

## Local development

Requires Node.js 22 for the Docker image and a supported Node version for local
npm tooling.

```powershell
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Start the Worker in a second terminal:

```powershell
npm run server
```

Worker: `http://localhost:3001`

Vite proxies `/api` to `http://localhost:3001`. The frontend and Worker need
matching local Supabase and Gemini configuration.

## Supabase contract

This repository does not contain database migrations. The following tables,
RPC functions, policies, and storage buckets are assumed to exist:

Tables:

- `profiles`
- `comments`
- `chat_messages`
- `admins`
- `kb_documents`
- `kb_chunks`

RPC functions:

- `is_admin`
- `consume_chat_message_limit`
- `dice_rolls_left`
- `consume_dice_roll`
- `grant_gamble_admin`
- `match_kb_chunks`

Storage:

- public bucket `avatars`
- avatar paths `<user-id>/avatar.png|jpg|webp`

When changing auth, comments, chat limits, gamble limits, or RAG, update and
deploy the database migration separately. Keep the frontend and
`worker/index.js` assumptions in sync. No SQL migration directory is currently
included in this repository.

## Worker API

### `GET /api/health`

Health endpoint. Returns `{ "ok": true }`.

### `POST /api/chat`

Requires `Authorization: Bearer <Supabase access token>`.

Request:

```json
{
  "message": "Hello",
  "history": [
    { "role": "user", "parts": [{ "text": "Previous question" }] }
  ]
}
```

Response: streamed NDJSON.

```text
{"type":"token","text":"..."}
{"type":"done","functionCall":{"name":"playAnimation","args":{"animation":"dance"}}}
```

Limits:

- 30 normal requests per IP per 15 minutes in the Worker isolate
- 20 user messages per day through `consume_chat_message_limit`
- commands are exempt from the IP flood guard but still consume the
  Postgres-backed per-user limit
- the IP map resets when an isolate is recycled

### Account deletion

There is no Worker route for this any more. The browser calls the Supabase RPC
`delete_my_account()` (signed-in users only), which deletes the account or demotes
an admin in one atomic step. See the gamble section above.

## Scripts and content utilities

### Anime catalog

```powershell
node scripts/update-anime-data.mjs
node scripts/update-anime-data.mjs --count 500
node scripts/update-anime-data.mjs --episodes-only
node scripts/update-anime-data.mjs "C:\full\path\to\anime.json"
```

The full refresh loads the top 500 popular AniList anime by default, follows
season relations, and refreshes episode fields. Use `--count 500` to choose a
different catalog size. `--episodes-only` is cheaper and intended for frequent
runs. Failures leave the existing JSON untouched.

### FAQ RAG

Configure `secret/.env`, then run:

```powershell
node scripts/ingest_faq.js
node scripts/ingest_faq.js "C:\full\path\to\faq.jsonl"
```

The script replaces all existing rows whose `kb_documents.source` starts with
`faq:` and generates `768`-dimension `gemini-embedding-001` vectors.

## Docker

Copy the Docker environment template:

```powershell
Copy-Item docker/.env.docker.example .env.docker
docker compose --env-file .env.docker up --build -d
```

Open `http://localhost:8080`.

The compose file builds a static frontend on port `3000` and a Wrangler API
container on port `3001`. Add `ALLOWED_ORIGIN` and configure `VITE_API_BASE_URL`
when the browser-facing frontend cannot reach `/api` through the same origin.

## Deployment

### Vercel frontend

The included `vercel.json` proxies `/api/:path*` to
`https://ellenbot-backend.ellenjoe-chat.workers.dev` and rewrites every frontend
route to `index.html`.

Set at least:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Set `VITE_API_BASE_URL` if `vercel.json` is not used or if the Worker has a
different public URL.

### Cloudflare Worker

Set these Worker secrets rather than committing them:

```powershell
wrangler secret put GEMINI_API_KEY
wrangler secret put GEMINI_MODEL
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
wrangler secret put ALLOWED_ORIGIN
```

Deploy with Wrangler after updating `wrangler.toml` or `worker/index.js`.

## Validation commands

```powershell
npm run lint
npm run typecheck
npm run build
npm run dev
npm run server
```

Before changing a route or shared component, also verify the affected page,
auth state, mobile behavior, and local/production API path.

## Safe editing guide

- Keep React route components in `src/pages/`.
- Put reusable overlays and UI under `src/componentsOverlay/`.
- Put global comments, hangers, loading, and theme code under `src/shared/`.
- Add route definitions in `src/App.jsx` and keep the wildcard fallback in mind.
- Keep public asset URLs rooted at `/`, such as `/models/file.glb`.
- Add a game to `src/gamesData/gameDefinitions.ts`; the Unity build folder must
  match its `id`.
- Add a model to `src/pages/3d envir/modelData.js`; add the GLB to
  `public/models/`.
- Keep animation names synchronized in `src/three/animations.ts`, the Worker,
  and any actual GLTF clip names.
- Add/modify page comments by passing the exact database `sectionId` convention.
- Treat `localStorage` progression and favorite stores as browser-only data.
- Keep all private credentials in `secret/.env`, Worker secrets, or server
  deployment configuration.
- Do not use the Supabase publishable key as authorization for server-only
  operations.
