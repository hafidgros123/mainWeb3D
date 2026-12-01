import { useLayoutEffect, useRef } from 'react'
import '../../shared/Hanger.css'

// A picture that is always on screen next to the chat:
// - chat open:   on the top-right corner of the chat window, a little over its edge
// - chat closed: sitting on the top-right corner of the small chat button
// The chat window and the button have cut corners (clip-path), which would cut the picture,
// so it lives next to them inside the overlay and its position is measured here.
function ChatHanger({ isOpen, src }: { isOpen: boolean; src: string }) {
  const imgRef = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    const img = imgRef.current
    const overlay = img?.parentElement
    if (!img || !overlay) return undefined
    const target = overlay.querySelector<HTMLElement>(isOpen ? '.chat-window' : '.chat-launcher')
    if (!target) {
      img.style.visibility = 'hidden'
      return undefined
    }

    const place = () => {
      const overlayBox = overlay.getBoundingClientRect()
      const box = target.getBoundingClientRect()
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      const width = img.offsetWidth
      const height = img.offsetHeight
      // right edge of the picture, and its top edge
      const right = box.right - overlayBox.left + (isOpen ? 0.6 : -0.5) * rem
      const top = isOpen ? box.top - overlayBox.top - 0.2 * rem : box.top - overlayBox.top - height * 0.5
      img.style.left = `${right - width}px`
      img.style.top = `${top}px`
      img.style.visibility = 'visible'
    }

    place()
    const observer = new ResizeObserver(place) // the window opens, the theme hint appears, the screen changes...
    observer.observe(overlay)
    observer.observe(target)
    observer.observe(img)
    return () => observer.disconnect()
  }, [isOpen])

  return <img ref={imgRef} className="hanger hanger--chat" src={src} alt="" aria-hidden="true" draggable="false" />
}

export default ChatHanger
