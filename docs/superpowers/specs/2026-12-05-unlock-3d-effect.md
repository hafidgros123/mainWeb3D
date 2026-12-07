# 3D unlock cyberpunk effect - spec and plan (2026-12-05)

Status: building (owner asked for it, including the button glitch).

## Goal
When the 3D page flips from locked to unlocked while someone is on the site (finishing a game, or typing /unlock3d
in chat), play a glitchy cyberpunk effect, and make the "3D environment locked" button itself glitch into
"Enter 3D environment".

## Behaviour
- Trigger: selectThreeDUnlocked goes false -> true after the app loaded (zustand subscribe). Never on page load for
  someone who already unlocked it.
- Overlay (about 2.8s) on top of whatever page they are on: screen flash, scanlines, jumping RGB slices, a panel that
  glitches in with "ACCESS GRANTED" (decoding text + RGB split) and "3D ENVIRONMENT UNLOCKED" + a filling bar, then
  glitches out. Never blocks clicks.
- Button: while the main page is on screen after an unlock, the button flickers (cyan/magenta flashes, jitter, scanlines)
  for about 3.6s and its label decodes from random characters into "Enter 3D environment". If the unlock happened on
  another page (a game), it waits and plays when the main page shows the button.
- Test hook: window.dispatchEvent(new Event('preview-unlock-3d')) replays everything.
- Plays even when Windows "animation effects" are off, like the rest of the motion (overlay lives in document.body,
  outside .app-shell where the global reduce-motion rule lives; the button gets an exemption in App.css).

## Files
- NEW src/shared/Unlock3DEffect.jsx (overlay component, useUnlockButtonGlitch, useScramble)
- NEW src/shared/unlock3DEffect.css (overlay + button glitch)
- EDIT src/App.jsx (mount once), src/pages/MainPage.jsx (button class + label), src/App.css (reduce-motion exemption)

## Why a portal to document.body
.route-transition has a transform animation; position: fixed inside a transformed ancestor is NOT relative to the screen.

## Checks (no test runner in this repo)
npm run lint, typecheck, build; browser: preview event shows overlay then removes it; real unlock through the store
shows overlay and button glitch; already-unlocked load shows nothing; no console errors.
