# Command glitch effect for every chat command (2026-12-07)

Status: built. Owner asked: same animation as /unlock3d, for any command, only the colours change.

## Behaviour
- Every slash command in the chat now plays the same ~2.8s glitch overlay (flash, scanlines, RGB slices, panel with
  decoding text, loading bar). Never blocks clicks.
- Colours: each command text maps to its own hue (hash), so /wave always looks the same, /dance looks different.
  Denied cases (3D locked, gamble out of range) are always red (hue 0). /unlock3d keeps the original cyan/magenta.
- /unlock3d first unlock still plays through the store flip (plus the button glitch). If 3D is already unlocked it
  plays through the command event.

## How
- Unlock3DEffect.jsx listens for window event `command-fx` with detail `{ title, subtitle, command?, hue? }`.
- unlock3DEffect.css: the two hard-coded cyan rgba() values became color-mix() on var(--cyan), so one inline
  override of --cyan/--magenta/--yellow recolours everything.
- ChatWindow.jsx: tiny `commandFx()` helper called in each command branch.

## Test
`window.dispatchEvent(new CustomEvent('command-fx', { detail: { title: 'HELLO', subtitle: 'TEST', command: '/wave' } }))`
Then npm run lint, typecheck, build.
