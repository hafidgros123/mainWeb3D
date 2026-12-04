# Motion and Sparks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add rising sparks on the three game cards, smooth page transitions, and scroll-in reveals, with plain CSS and no new dependency.

**Architecture:** Each game card gets a thin non-filtered wrapper (`.shard-cell`) that holds the card and a spark layer, so the card's `drop-shadow` glow is never recomputed by animating children. Page transitions use the existing `.route-transition` CSS enter animation plus React Router `viewTransition` where supported. Scroll reveal is one shared `IntersectionObserver` exposed as a ref callback.

**Tech Stack:** React 19, React Router 7, Vite 8, plain CSS. Verification: `npm run lint`, `npm run typecheck`, `npm run build`, and a browser check (Playwright MCP or manual on the dev server).

**Spec:** `docs/superpowers/specs/2026-12-02-motion-and-sparks-design.md`

**No test runner exists in this repo** (scripts are dev, build, lint, typecheck, webp, server). Adding one would break "no new dependency", so each task is verified by lint, typecheck, build and a browser check with an exact expected result.

## Global Constraints

- No new dependency, no canvas, no animation library.
- Animate only `transform` and `opacity`.
- Do not change card shapes (`--shard-shape`, `--back-shape`, torn info bar) or the `ThemeBackground` crossfade.
- Sparks and any overlay use `pointer-events: none`; card click and hover must keep working.
- Everything respects `@media (prefers-reduced-motion: reduce)`.
- Old diamonds (`.shard-bits` and its 4 `<i />`) are removed.
- Color per card comes from `--shard-a` (purple `#9b7bff`, blue `#5fb4ff`, pink `#ff5c86`).
- Reveal happens once per element, never repeats.

## Review Focus

1. Reduced motion on: nothing may stay hidden or invisible; reveals show instantly, sparks off.
2. Browser without `IntersectionObserver` or without View Transitions: content stays visible, no console error.
3. Cards remain clickable, hoverable and keyboard-focusable (focus ring still shows) with sparks present.
4. Phone width (max 43.75rem): single column keeps its stagger and no horizontal scrollbar from sparks.
5. Fast route changes or back/forward during a transition, and theme switch mid-transition: no stuck blank page, no double flash.

---

### Task 1: Sparks and card wrapper

**Files:**
- Create: `src/pages/ShardSparks.jsx`
- Create: `src/pages/shardSparks.css`
- Modify: `src/pages/MainPage.jsx` (the `gameDefinitions.map` block inside `.shard-grid`; remove `.shard-bits` span; add wrapper and sparks; import the new css)
- Modify: `src/pages/gameShards.css`

**Interfaces:**
- Produces: `ShardSparks()` default export, no props, renders `<span className="shard-sparks" aria-hidden="true">` with 8 `<i>` children.
- Produces: markup `<div className="shard-cell"> <Link className="shard-card">…</Link> <ShardSparks /> </div>`. Task 3 relies on `.shard-cell` as the element that gets the reveal.
- Produces: CSS custom properties on `.shard-cell` (`--shard-a`, `--shard-b`, shape vars) that both card and sparks inherit.

- [ ] **Step 1: Baseline.** Run `npm run dev`, open `/`, take a screenshot of the three cards at desktop width (about 1450px) and at 400px width. Keep both for comparison.

- [ ] **Step 2: Move selectors in `gameShards.css` from card to cell.** Every rule written `.shard-card:nth-child(N)` that only sets custom properties or `margin-top` / `margin-left` becomes `.shard-cell:nth-child(N)` (custom properties inherit into the card). `.shard-card:nth-child(2) .shard-image::after` and the `(3)` one become `.shard-cell:nth-child(N) .shard-image::after`. Same for the phone rules in the `max-width: 43.75rem` block. Delete the `--shard-a` and `--shard-b` defaults from the `.shard-card` base rule and put them on a new `.shard-cell` base rule (`position: relative; display: block;` plus those two defaults). Delete the whole `.shard-bits` section (the `.shard-bits`, `.shard-bits i`, and every `.shard-bits i:nth-child` / `.shard-card:nth-child(n) .shard-bits i` rule). `.shard-grid` stays as is; its children are now cells.

- [ ] **Step 3: Update `MainPage.jsx`.** Wrap each `<Link className="shard-card" key=…>` in `<div className="shard-cell" key={game.id}>` (move `key` to the wrapper), remove `<span className="shard-bits" …>`, and render `<ShardSparks />` after the Link. Import `./ShardSparks` and `./shardSparks.css`.

- [ ] **Step 4: Implement `ShardSparks` in `src/pages/ShardSparks.jsx`.** A module-level constant `SPARKS` of 8 objects `{ x, size, delay, dur, drift }` with fixed values (no `Math.random`, so renders are stable), mapped to `<i style={{ '--x': …, '--size': …, '--delay': …, '--dur': …, '--drift': … }} />`. Spread `x` between 8% and 92%, `size` 0.2 to 0.4rem, `dur` 3.5 to 6s, negative `delay` values so sparks are already mid-flight on load.

- [ ] **Step 5: Implement `src/pages/shardSparks.css`.** `.shard-sparks` is `position: absolute; inset: 0; z-index: 4; pointer-events: none; opacity: 0.7; transition: opacity 220ms ease`. Each `i` is a small circle (`border-radius: 50%`) with `background: var(--shard-b)` and `box-shadow: 0 0 0.4rem var(--shard-a)`, positioned at `left: var(--x)`, starting near the bottom of the picture area, animated by one `@keyframes shard-spark-rise` (translateY up about 110% of the card height, translateX by `--drift`, opacity 0 → 1 → 0) using `var(--dur)` and `var(--delay)`, `infinite`, `linear`. `.shard-cell:hover .shard-sparks, .shard-cell:focus-within .shard-sparks { opacity: 1; }`. Inside `@media (prefers-reduced-motion: reduce)` set `.shard-sparks { display: none; }`. Only `transform` and `opacity` animate; add `will-change: transform, opacity` on `i`.

- [ ] **Step 6: Verify.** Run `npm run lint`, `npm run typecheck`, `npm run build`. Expected: all pass. In the browser: three cards look identical to the Step 1 screenshots (same shapes, colors, vertical offsets, mobile stagger); diamonds are gone; sparks rise in each card's color; hover raises spark brightness and the card still lifts; clicking a card opens `/games/<id>`; Tab focus shows the white focus bar. DevTools emulating reduced motion hides sparks. No horizontal scrollbar at 400px.

- [ ] **Step 7: Commit**

```bash
git add src/pages/ShardSparks.jsx src/pages/shardSparks.css src/pages/MainPage.jsx src/pages/gameShards.css
git commit -m "feat: replace diamond bits with rising sparks"
```

---

### Task 2: Page transitions

**Files:**
- Modify: the CSS file that defines `.route-transition` (find it by searching `src/*.css` and `src/**/*.css` for `route-transition`; most likely `src/index.css` or `src/App.css`)
- Modify: `src/main.jsx` (check only; edit only if needed, see Step 1)
- Modify: `src/App.jsx` (the `.home-link` Link)
- Modify: `src/pages/MainPage.jsx` (`.shard-card`, `.three-d-link`, `.anime-updates-link`, `.project-link--secondary` Links)
- Modify: `src/pages/anime/AnimeCard.jsx` (`.anime-card-link`)

**Interfaces:**
- Consumes: `.shard-cell` markup from Task 1 (only for the card Link location).
- Produces: `viewTransition` prop on in-app `Link`s; CSS for `::view-transition-old(root)` and `::view-transition-new(root)`.

- [ ] **Step 1: Check the router type in `src/main.jsx`.** Note whether it uses `BrowserRouter` or `createBrowserRouter` + `RouterProvider`. `viewTransition` on `Link` is guaranteed with a data router; with `BrowserRouter` it must be tested in Step 5. If it does not fire with `BrowserRouter`, switch only if the change is a few lines and keeps `AppContent` as the route tree; otherwise skip view transitions and keep Step 2 (CSS-only enter) as the whole feature, and tell the owner.

- [ ] **Step 2: Improve the `.route-transition` enter animation.** Keyframes: opacity 0 → 1 and `translateY(0.75rem)` → 0, about 350ms `ease-out`. Keep it only on transform and opacity. Inside `@media (prefers-reduced-motion: reduce)` set `animation-duration: 1ms` (or `animation: none`).

- [ ] **Step 3: Add `viewTransition` to the in-app Links listed above.** Do not add it to external `<a>` tags or `ChatOverlay`'s `navigate('/profile')`.

- [ ] **Step 4: Add view-transition CSS.** Wrapped in `@supports (view-transition-name: none)`. Old root fades out (about 200ms), new root fades in with a small rise (about 300ms). Give `.theme-bg` `view-transition-name: theme-bg` and the chat overlay root element `view-transition-name: chat-overlay` (find its root class in `src/componentsOverlay/chat/ChatOverlay.jsx`) so the background and chat do not re-fade on every navigation. Inside the reduced-motion media query set `::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }`.

- [ ] **Step 5: Verify.** Run `npm run lint`, `npm run typecheck`, `npm run build`. Expected: pass. In the browser (Chromium): clicking a game card, "Main project", "Anime Updates", and an anime card each shows a quick fade-out then fade-in with the background and chat button staying steady. Firefox or a browser without View Transitions: page still loads with the CSS enter animation, no console error. Rapidly clicking back/forward five times never leaves a blank page.

- [ ] **Step 6: Commit**

```bash
git add -A src
git commit -m "feat: smoother page transitions"
```

---

### Task 3: Scroll reveal

**Files:**
- Create: `src/shared/reveal.js`
- Create: `src/shared/reveal.css`
- Modify: `src/pages/MainPage.jsx`
- Modify: `src/App.jsx` or `src/pages/MainPage.jsx` (import `../shared/reveal.css` once, where the first consumer is)

**Interfaces:**
- Produces: `reveal(node: Element | null): void | (() => void)` in `src/shared/reveal.js`, used as `ref={reveal}`. It adds class `reveal` to the node, observes it with one shared `IntersectionObserver` (`threshold: 0.15`, `rootMargin: '0px 0px -8% 0px'`), adds `is-visible` the first time it intersects, then unobserves. It returns a cleanup that unobserves. If `IntersectionObserver` is undefined or `matchMedia('(prefers-reduced-motion: reduce)').matches`, it adds `reveal is-visible` immediately and returns nothing.
- Produces: CSS `.reveal { opacity: 0; transform: translateY(1.5rem); transition: opacity 500ms ease, transform 500ms ease; transition-delay: var(--reveal-delay, 0ms); }` and `.reveal.is-visible { opacity: 1; transform: none; }`. Includes a reduced-motion block that sets `transition: none`.

- [ ] **Step 1: Implement `reveal` and `reveal.css`** as specified in Interfaces. The module creates the observer lazily on first call so importing it has no side effects.

- [ ] **Step 2: Apply to the main page.** Add `ref={reveal}` to: each `.shard-cell` (with `style={{ '--reveal-delay': `${index * 120}ms` }}`, using the map index), `.main-feature-links`, `.project-links`, each `details.about-page`, and `.contact-section`. Do not touch `DiceGamble`, `PageComments` or the title block.

- [ ] **Step 3: Check the reveal does not fight card hover.** The reveal transform is on `.shard-cell`, the hover lift is on `.shard-card`, so they stay independent. Confirm `.shard-cell` has no other `transition` set in `gameShards.css`.

- [ ] **Step 4: Verify.** Run `npm run lint`, `npm run typecheck`, `npm run build`. Expected: pass. In the browser: on load the three cards in view slide in one after another (about 120ms apart); scrolling down makes the feature links, project links, "About" and "FAQ" boxes and Contact fade in once when reached; scrolling back up and down does not replay them. With reduced motion emulated, everything is visible immediately. With `window.IntersectionObserver` deleted in the console before load, everything is visible. Final check across the whole feature: reload `/`, move through `/`, `/anime`, `/3d` (if unlocked) and back; no console errors; a quick DevTools Performance recording of 5 seconds on `/` shows no long frames caused by the sparks.

- [ ] **Step 5: Commit**

```bash
git add src/shared/reveal.js src/shared/reveal.css src/pages/MainPage.jsx
git commit -m "feat: scroll reveal on main page"
```
