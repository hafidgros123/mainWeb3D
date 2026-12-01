# EllenBot Animated Link 3D

A React and Vite site with a themed game hub, anime catalogue, Supabase authentication,
Gemini chat integration, and an interactive Three.js model viewer.

## Stack

- React 19, React Router, Zustand
- Vite 8
- Three.js
- Supabase
- Cloudflare Workers with Hono
- Google Generative AI

## Local development

```powershell
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`. Start the API separately:

```powershell
npm run server
```

The API runs at `http://localhost:3001`. Vite forwards `/api` requests to it.

Create `secret/.env` with:

```env
GEMINI_API_KEY=
GEMINI_MODEL=
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
ALLOWED_ORIGIN=http://localhost:5173
```

Keep credentials in server-side secrets. Never place the Supabase service-role key
or Gemini API key in a `VITE_*` variable.

## Scripts

```text
npm run dev       Start the frontend
npm run server    Start the Cloudflare Worker locally
npm run build     Build the frontend
npm run preview   Preview the production build
npm run lint      Run Oxlint
npm run typecheck Check TypeScript
```

Utility scripts:

```powershell
node scripts/update-anime-data.mjs
node scripts/ingest_faq.js
```

## Docker

Copy the environment template and fill in private values:

```powershell
Copy-Item .env.docker.example .env.docker
docker compose --env-file .env.docker up --build -d
```

Open `http://localhost:8080`. The frontend is served by Nginx and the API by the
Worker container.

## Deployment

- Deploy the Vite build to a static host such as Vercel.
- Deploy `worker/index.js` with Wrangler.
- Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optional
  `VITE_API_BASE_URL` in the frontend environment.
- Set `GEMINI_API_KEY`, `GEMINI_MODEL`, `SUPABASE_URL`,
  `SUPABASE_SERVICE_ROLE_KEY`, and `ALLOWED_ORIGIN` as Worker secrets.

## Project layout

```text
src/                 React application
src/pages/           Route-level pages
src/componentsOverlay/ Shared overlays
src/store/           Zustand stores
src/three/           Shared 3D animation definitions
worker/index.js      Chat and account API
public/              Static images, audio, video, and models
scripts/             Data refresh and FAQ ingestion utilities
```
