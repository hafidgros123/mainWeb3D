import { useEffect, useRef } from 'react'

// Pixel embers rising from the ground of one game card (styles: shardSparks.css).
// All three games use exactly the same behaviour. Every spark re-rolls its numbers each time it starts a new
// flight (onAnimationIteration), so nothing repeats in the same place. Math.random is only used inside the
// effect and the event handler, never while rendering.

const COUNT = 20 // sparks per card
const SHAPES = ['solid', 'solid', 'ring', 'twin'] // pixel looks (see shardSparks.css)
const SIZES = [0.4, 0.6, 0.8] // pixel sizes in rem. Only these steps, so everything sits on one pixel grid
const AREA_X = [-8, 108] // % across the card where sparks can appear. Below 0 / above 100 = just outside the card edges
const GROUND = [60, 66] // % of the card height where sparks appear (just above the text bar)
const RISE = [12, 22] // rem they fly up before dying out (bigger = they cover more area above the card)
const DURATION = [2.8, 4.2] // seconds per flight (smaller = faster)

function rand(min, max) {
  return min + Math.random() * (max - min)
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function applyRoll(el) {
  const style = el.style
  style.setProperty('--x', `${rand(AREA_X[0], AREA_X[1]).toFixed(1)}%`)
  style.setProperty('--y', `${rand(GROUND[0], GROUND[1]).toFixed(1)}%`)
  style.setProperty('--p', `${pick(SIZES)}rem`)
  style.setProperty('--rise', `${rand(RISE[0], RISE[1]).toFixed(1)}rem`)
  style.setProperty('--dur', `${rand(DURATION[0], DURATION[1]).toFixed(2)}s`)
  el.dataset.shape = pick(SHAPES)
}

function ShardSparks() {
  const layerRef = useRef(null)

  useEffect(() => {
    for (const spark of layerRef.current.children) {
      applyRoll(spark)
      // spread the sparks along their flight so they do not all launch together
      spark.style.animationDelay = `-${((Number(spark.dataset.i) / COUNT) * DURATION[1]).toFixed(2)}s`
    }
  }, [])

  return (
    <span
      className="shard-sparks"
      aria-hidden="true"
      ref={layerRef}
      onAnimationIteration={(event) => {
        if (event.target !== event.currentTarget) applyRoll(event.target)
      }}
    >
      {Array.from({ length: COUNT }, (_, index) => <i key={index} data-i={index} />)}
    </span>
  )
}

export default ShardSparks
