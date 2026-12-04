# Motion and sparks - short design (2026-12-02)

Status: waiting for approval. Nothing built yet.

## Intent and why
The site feels static. The owner wants cool animations when moving between pages and when scrolling, and small particles rising on the three game cards on the main page. The owner said the old floating diamonds (the 4 `<i />` in `.shard-bits`) should be removed and replaced by new tiny sparks.

## Goals
- Sparks: tiny dots rise from each game card and fade, colored per card (purple, blue, pink via `--shard-a`). Slightly livelier on hover.
- Page change: nicer enter animation on every route change. Smooth exit + enter where the browser supports View Transitions (React Router 7 `viewTransition`), plain CSS enter everywhere else.
- Scroll: sections (game cards, FAQ, comments, etc.) slide/fade in as they reach the viewport.
- All of it respects `prefers-reduced-motion` (off or near off).

## Non-goals
- No new dependency, no canvas, no animation library.
- No change to card shapes (`--shard-shape`, `--back-shape`, torn info bar in `gameShards.css`).
- No change to theme background crossfade (`ThemeBackground`).

## Anti-goals
- Must not lag weak PCs (owner jokes about this on the site). Animate only `transform` and `opacity`.
- Must not break card clicks or hover (sparks use `pointer-events: none`).

## Constraints
- Stack: React 19, React Router 7, plain CSS, Vite.
- `.shard-card` has `filter: drop-shadow(...)`. Animating children inside a filtered element can force the glow to be recomputed every frame.
- `.app-shell` has `overflow: hidden`; scroll watcher must not depend on it.

## Approaches considered
- A. Plain CSS + tiny helpers (CHOSEN by owner).
- B. Framer Motion: full exit control, but extra weight and route wrapper rewrite.
- C. Canvas particle layer: more sparks, but per-frame JS cost, overkill.

## Design (A)
1. Sparks: delete `.shard-bits` and its 4 `<i />` from `MainPage.jsx` and `gameShards.css`. Add about 8 `<i>` sparks per card in a layer placed OUTSIDE the filtered card (thin per-card wrapper), each with CSS variables for left position, size, delay, duration, sway. One shared `@keyframes` (rise + fade + small sideways drift). Color from the card's `--shard-a`. Hover shortens duration a bit.
2. Page transition: improve the existing `.route-transition` enter keyframes (fade + small rise). Add `viewTransition` to links/navigation for smooth exit where supported; add `::view-transition-*` styles. Fallback is the CSS enter animation.
3. Scroll reveal: small `useReveal` hook with `IntersectionObserver` that adds `is-visible`; CSS handles slide/fade, with stagger for the three cards. Reveals once, no repeat.
4. Reduced motion: `@media (prefers-reduced-motion: reduce)` disables sparks and reveals, shortens transitions.

## Decided by Claude (owner can override)
- About 8 sparks per card, sparks sit in a wrapper outside the filtered card.
- Reveal once only, not every scroll.
- Where reveal applies: main page sections first; other pages can opt in later.

## Left to the builder
Exact timings, easing, spark sizes and counts, which sections get reveal, exact view-transition styles.
