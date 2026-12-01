import { useState } from 'react'
import { MODS, MOD_SOURCES, type Mod, type ModSource } from '../../modsData/modList'
import Hanger from '../../shared/Hanger'
import './mods.css'

type Filter = 'all' | ModSource

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'mine', label: 'My mods' },
  { id: 'gamebanana', label: 'GameBanana' },
  { id: 'nexusmods', label: 'Nexus Mods' },
]

// The empty picture: frame corners, a tiny landscape icon and a label. Follows the site theme.
function PreviewPlaceholder({ label }: { label: string }) {
  return (
    <span className="mod-placeholder">
      <svg viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <rect x="4" y="4" width="56" height="40" />
        <circle cx="20" cy="17" r="5" />
        <path d="M4 38 22 23 34 33 44 25 60 39" />
      </svg>
      <span className="mod-placeholder-label">{label}</span>
    </span>
  )
}

function Thumb({ mod }: { mod: Mod }) {
  return mod.preview ? <img src={mod.preview} alt="" loading="lazy" /> : <PreviewPlaceholder label="preview" />
}

function ModsPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const [activeId, setActiveId] = useState<string | null>(null)

  const shown = filter === 'all' ? MODS : MODS.filter((mod) => mod.source === filter)
  // The preview follows the mouse (or the keyboard focus); until then the first mod is shown.
  const active = shown.find((mod) => mod.id === activeId) ?? shown[0] ?? null

  return (
    <main className="mods-page">
      <p className="eyebrow">Recommended</p>
      <h1>Mods</h1>
      <p className="mods-intro">
        My own mods, plus the ones I recommend from GameBanana and Nexus Mods. Hover a mod to preview it, click it to open it on its own page.
      </p>

      <div className="mod-filters" role="group" aria-label="Filter mods by site">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="mod-filter"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {active === null ? (
        <p className="mods-empty">No mods in this list yet.</p>
      ) : (
        <div className="mods-layout">
          <div className="mod-list-col">
          <Hanger className="hanger--list" src="/hang/ellen-joe.gif" />
          <ul className="mod-list">
            {shown.map((mod) => (
              <li key={mod.id}>
                <a
                  className={`mod-row${mod.id === active.id ? ' is-active' : ''}`}
                  data-source={mod.source}
                  href={mod.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setActiveId(mod.id)}
                  onFocus={() => setActiveId(mod.id)}
                >
                  <span className="mod-thumb" aria-hidden="true">
                    <Thumb mod={mod} />
                  </span>
                  <span className="mod-main">
                    <span className="mod-head">
                      <span className="mod-badge">{MOD_SOURCES[mod.source].label}</span>
                      <strong>{mod.title}</strong>
                    </span>
                    <small className="mod-game">{mod.game}</small>
                    <small className="mod-desc">{mod.description}</small>
                  </span>
                  <span className="mod-go" aria-hidden="true">&#8599;</span>
                </a>
              </li>
            ))}
          </ul>
          </div>

          <aside className="mod-preview" aria-hidden="true" data-source={active.source}>
            <div className="mod-preview-card">
              <div className="mod-preview-image" key={active.id}>
                {active.preview ? <img src={active.preview} alt="" /> : <PreviewPlaceholder label="preview coming soon" />}
              </div>
              <div className="mod-preview-caption">
                <span className="mod-badge">{MOD_SOURCES[active.source].label}</span>
                <strong>{active.title}</strong>
                <small>{active.game}</small>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  )
}

export default ModsPage
