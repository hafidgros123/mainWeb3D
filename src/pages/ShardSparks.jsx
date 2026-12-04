import { useEffect, useRef } from 'react'

// Random pixel sparks that shoot up over one game card (styles: shardSparks.css).
// Every spark re-rolls its position, size, pixel pattern, height, speed and drift each time it starts a new
// flight (onAnimationIteration), so nothing repeats in the same place. Math.random is only used inside
// the effect and the event handler, never while rendering.

const COUNT = 12 // sparks per card
const SHAPES = ['solid', 'solid', 'solid', 'ring', 'twin'] // pixel looks, drawn in shardSparks.css (solid is the most common)

function rand(min, max) {
  return min + Math.random() * (max - min)
}

function randomize(el) {
  const style = el.style
  style.setProperty('--x', `${rand(3, 92).toFixed(1)}%`) // where it appears, left to right
  style.setProperty('--y', `${rand(28, 64).toFixed(1)}%`) // where it appears, top to bottom (kept above the text bar)
  style.setProperty('--p', `${rand(0.4, 0.85).toFixed(2)}rem`) // size of the pixel
  style.setProperty('--drift', `${rand(-1.2, 1.2).toFixed(2)}rem`) // sideways wobble
  style.setProperty('--rise', `${rand(5, 12).toFixed(1)}rem`) // how far it flies up
  style.setProperty('--dur', `${rand(1.4, 3.2).toFixed(2)}s`) // flight time (smaller = faster)
  el.dataset.shape = SHAPES[Math.floor(Math.random() * SHAPES.length)]
}

function ShardSparks() {
  const layerRef = useRef(null)

  useEffect(() => {
    for (const spark of layerRef.current.children) {
      randomize(spark)
      spark.style.animationDelay = `-${rand(0, 3).toFixed(2)}s` // already mid-flight, all out of step
    }
  }, [])

  return (
    <span
      className="shard-sparks"
      aria-hidden="true"
      ref={layerRef}
      onAnimationIteration={(event) => {
        if (event.target !== event.currentTarget) randomize(event.target)
      }}
    >
      {Array.from({ length: COUNT }, (_, index) => <i key={index} />)}
    </span>
  )
}

export default ShardSparks
