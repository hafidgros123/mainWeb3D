import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { selectThreeDUnlocked, useProgression } from '../store/progressionStore'
import './unlock3DEffect.css'

// Cyberpunk glitch effect (styles: unlock3DEffect.css).
// - <Unlock3DEffect /> is mounted once in App.jsx. It plays a glitchy full-screen overlay when:
//     1. the 3D page flips from locked to unlocked (finishing a game, or /unlock3d in the chat) -> cyan/magenta
//     2. ANY chat command fires a 'command-fx' event (ChatWindow.jsx does this) -> same effect, other colours
// - useUnlockButtonGlitch() + useScramble() make the "3D environment locked" button glitch on the main page.
// - Test any time from the browser console:
//     window.dispatchEvent(new Event('preview-unlock-3d'))
//     window.dispatchEvent(new CustomEvent('command-fx', { detail: { title: 'HELLO', subtitle: 'TEST', command: '/wave' } }))
//   detail = { title, subtitle, command?, hue? }. hue (0-359) picks the colours; without it the hue comes from the
//   command text (every command gets its own colour); with neither, you get the default cyan/magenta. hue 0 = red.
// It renders into document.body (a portal) because the page transition has a transform, and position: fixed
// inside a transformed parent would not cover the screen.

const OVERLAY_MS = 2800 // keep in sync with the 2.8s in unlock3DEffect.css
const BUTTON_MS = 3600 // keep in sync with the 3.6s in unlock3DEffect.css and App.css
const PREVIEW_EVENT = 'preview-unlock-3d'
const COMMAND_EVENT = 'command-fx'
const UNLOCK_FX = { title: 'ACCESS GRANTED', subtitle: '3D ENVIRONMENT UNLOCKED' }
const GLYPHS = '#%&@$0123456789<>/|'

// every command text maps to the same hue every time
function hueOf(text) {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 360
  return hash
}

// overrides the three neon colours of the overlay (undefined = keep the css defaults)
function paletteStyle(hue) {
  if (hue === undefined) return undefined
  return {
    '--cyan': `hsl(${hue} 100% 55%)`,
    '--magenta': `hsl(${(hue + 150) % 360} 100% 60%)`,
    '--yellow': `hsl(${(hue + 60) % 360} 100% 62%)`,
  }
}

// ---------- text that "decodes": random characters resolve into the real text from left to right ----------

function scrambleText(target, progress) {
  const revealed = Math.floor(target.length * progress)
  let out = ''
  for (let i = 0; i < target.length; i += 1) {
    const char = target[i]
    out += char === ' ' || i < revealed ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
  }
  return out
}

export function useScramble(target, { enabled = true, duration = 900, delay = 0 } = {}) {
  const [text, setText] = useState(target)

  useEffect(() => {
    if (!enabled) return undefined
    const start = performance.now() + delay
    const tick = () => {
      const progress = Math.min(1, Math.max(0, (performance.now() - start) / duration))
      setText(scrambleText(target, progress))
      if (progress >= 1) window.clearInterval(timer)
    }
    const timer = window.setInterval(tick, 45)
    tick()
    return () => window.clearInterval(timer)
  }, [target, enabled, duration, delay])

  return enabled ? text : target
}

// ---------- the button: a tiny shared state, so a game page can trigger it before the main page is on screen ----------

let buttonFx = 'idle' // idle | pending (waiting for the button to be on screen) | playing
const buttonListeners = new Set()

function emitButton() {
  buttonListeners.forEach((listener) => listener())
}

function subscribeButton(listener) {
  buttonListeners.add(listener)
  return () => buttonListeners.delete(listener)
}

function triggerButtonGlitch() {
  buttonFx = 'pending'
  emitButton()
}

export function useUnlockButtonGlitch() {
  const active = useSyncExternalStore(subscribeButton, () => buttonFx !== 'idle', () => false)

  useEffect(() => {
    if (buttonFx !== 'pending') return undefined
    buttonFx = 'playing'
    const timer = window.setTimeout(() => {
      buttonFx = 'idle'
      emitButton()
    }, BUTTON_MS)
    return () => {
      window.clearTimeout(timer)
      if (buttonFx === 'playing') buttonFx = 'pending' // left the page mid-effect: play again next time
    }
  }, [active])

  return active
}

// ---------- the full-screen overlay ----------

function UnlockOverlay({ fx, onDone }) {
  const title = useScramble(fx.title, { duration: 800 })
  const subtitle = useScramble(fx.subtitle, { duration: 1300, delay: 500 })

  useEffect(() => {
    const timer = window.setTimeout(onDone, OVERLAY_MS)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <div className="unlock3d" style={paletteStyle(fx.hue)}>
      <span className="unlock3d__sr" role="status">{`${fx.title} ${fx.subtitle}`}</span>
      <div className="unlock3d__visual" aria-hidden="true">
        <div className="unlock3d__dim" />
        <div className="unlock3d__scan" />
        <div className="unlock3d__slices">
          <i /><i /><i /><i /><i /><i /><i />
        </div>
        <div className="unlock3d__flash" />
        <div className="unlock3d__panel">
          <p className="unlock3d__title" data-text={title}>{title}</p>
          <p className="unlock3d__subtitle">{subtitle}</p>
          <div className="unlock3d__bar"><i /></div>
        </div>
      </div>
    </div>
  )
}

function Unlock3DEffect() {
  const [fx, setFx] = useState(null) // null = not playing; a new run number restarts the effect

  useEffect(() => {
    let unlocked = selectThreeDUnlocked(useProgression.getState())
    const play = (detail) => {
      const hue = detail?.hue ?? (detail?.command ? hueOf(detail.command) : undefined)
      setFx((prev) => ({ ...UNLOCK_FX, ...detail, hue, run: (prev?.run ?? 0) + 1 }))
    }
    const playUnlock = () => {
      triggerButtonGlitch()
      play()
    }
    const onCommand = (event) => play(event.detail)
    const stop = useProgression.subscribe((state) => {
      const now = selectThreeDUnlocked(state)
      if (now && !unlocked) playUnlock()
      unlocked = now
    })
    window.addEventListener(PREVIEW_EVENT, playUnlock)
    window.addEventListener(COMMAND_EVENT, onCommand)
    return () => {
      stop()
      window.removeEventListener(PREVIEW_EVENT, playUnlock)
      window.removeEventListener(COMMAND_EVENT, onCommand)
    }
  }, [])

  if (!fx) return null
  return createPortal(<UnlockOverlay key={fx.run} fx={fx} onDone={() => setFx(null)} />, document.body)
}

export default Unlock3DEffect
