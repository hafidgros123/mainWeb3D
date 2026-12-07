import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { gameDefinitions } from '../../gamesData/gameDefinitions'
import { useProgression } from '../../store/progressionStore'
import PageComments from '../../shared/PageComments'
import TurnPlaceholder from '../../shared/TurnPlaceholder'
import './gamepage.css'



function GamePage() {
  const { gameId } = useParams()
  const game = gameDefinitions.find((definition) => definition.id === gameId)
  const currentId = game?.id

  const frameRef = useRef(null)
  // 'checking' -> looking for the Unity build, 'ready' -> found, 'missing' -> not exported yet
  const [build, setBuild] = useState('checking')

  const completeGame = useProgression((state) => state.completeGame)
  const isCompleted = useProgression((state) => state.completedGames.includes(gameId))

  // Look for the Unity WebGL build in public/unity/<game-id>/index.html.
  // (In dev, a missing file returns the app's own page, so we check for Unity's loader code.)
  useEffect(() => {
    if (!currentId) return undefined
    let cancelled = false
    setBuild('checking')

    fetch(`/unity/${currentId}/index.html`)
      .then((response) => (response.ok ? response.text() : ''))
      .then((text) => {
        if (!cancelled) setBuild(text.includes('createUnityInstance') ? 'ready' : 'missing')
      })
      .catch(() => {
        if (!cancelled) setBuild('missing')
      })

    return () => {
      cancelled = true
    }
  }, [currentId])

  // The Unity game tells the page when the player finishes it:
  // window.parent.postMessage({ type: 'game-complete' }, window.location.origin)
  useEffect(() => {
    if (!currentId) return undefined

    function handleMessage(event) {
      if (event.origin !== window.location.origin) return
      if (event.source !== frameRef.current?.contentWindow) return
      if (event.data?.type === 'game-complete') completeGame(currentId)
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [currentId, completeGame])

  if (!game) {
    return <TurnPlaceholder message="That game was not found." />
  }

  return (
    <main className="game-page">
      <p className="eyebrow">
        Game {game.number}
        {isCompleted && <span className="game-complete-badge">Completed</span>}
      </p>
      <h1>{game.title}</h1>

      {build === 'ready' ? (
        <section className="game-frame" aria-label={`${game.title} game`}>
          <iframe
            ref={frameRef}
            title={game.title}
            src={`/unity/${game.id}/index.html`}
            allow="fullscreen"
            allowFullScreen
          />
        </section>
      ) : (
        <section className="game-placeholder" aria-label={`${game.title} placeholder`}>
          <TurnPlaceholder
            message={build === 'checking'
              ? "loading the assets..may take a good moment depending on your pc (please get a better gpu and cpu) or maybe the browser is just being a chud and not loading the assets properly (try refreshing)"
              : "ok soo.....i probably didn't finish things on this one yet (or maybe you broke it who knows at this point im not even surprised) "}
            detail={`Put the WebGL build in public/unity/${game.id}/.`}
          />
        </section>
      )}

      <PageComments sectionId={game.id} />
    </main>


  )
}

export default GamePage