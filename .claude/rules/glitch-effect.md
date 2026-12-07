---
paths:
  - "src/shared/Unlock3DEffect.jsx"
  - "src/shared/unlock3DEffect.css"
  - "src/componentsOverlay/chat/**"
  - "src/diceGamble/DiceGamble.jsx"
  - "src/App.jsx"
---

# Glitch effect rules

Spec: `docs/superpowers/specs/2026-12-05-unlock-3d-effect.md` and `2026-12-07-command-glitch-effect.md`.
Vault note: `C:\z-Vault\mainWeb3D\Glitch Effect.md`.

- One overlay, mounted once in `App.jsx` as `<Unlock3DEffect />`, rendered into `document.body` by a portal
  (the route transition has a transform, which breaks `position: fixed`).
- Triggers: zustand unlock flip (false -> true) and the window event `command-fx`
  (`detail = { title, subtitle, command?, hue? }`). Console test: `window.dispatchEvent(new Event('preview-unlock-3d'))`.
- Colour: explicit `hue`, else a hash of `command`, else default cyan/magenta. Denied = `hue: 0` (red).
  Colours are the CSS vars `--cyan`, `--magenta`, `--yellow` on `.unlock3d`; glow uses `color-mix()` on `--cyan`.
- Every chat command branch in `ChatWindow.jsx` calls `commandFx()`. A new command needs its own call.
- Keep `OVERLAY_MS` (jsx) equal to the 2.8s in the CSS, and `BUTTON_MS` equal to 3.6s (jsx + CSS + App.css).
- The overlay disappears if the page navigates to `/watch` (outside the shell). Anything that navigates right after a
  command must wait `COMMAND_FX_MS` (2900) like `DiceGamble.jsx` does for `/6`..`/95`.
- Never block clicks (`pointer-events: none`). The overlay ignores the global reduce-motion rule on purpose.
