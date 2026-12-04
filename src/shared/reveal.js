// Scroll-in reveal. Use it as a ref:  <section ref={reveal}>
// One shared IntersectionObserver for the whole page. The element gets class "reveal" (hidden, shifted down)
// and then "is-visible" the first time it reaches the screen. It never replays.
// A browser without IntersectionObserver: shown immediately, nothing stays hidden.
// ("prefers-reduced-motion" is deliberately NOT checked: the owner wants the motion even with Windows animations off.)

let observer = null

function getObserver() {
  if (observer) return observer

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    },
    // threshold 0 on purpose: a tall opened FAQ would never reach 15% visible and stay hidden forever
    { threshold: 0, rootMargin: '0px 0px -8% 0px' },
  )

  return observer
}

export function reveal(node) {
  if (!node) return undefined

  node.classList.add('reveal')

  // already shown once (ref re-run on re-render): leave it alone
  if (node.classList.contains('is-visible')) return undefined

  if (typeof IntersectionObserver === 'undefined') {
    node.classList.add('is-visible')
    return undefined
  }

  const io = getObserver()
  io.observe(node)
  return () => io.unobserve(node)
}
