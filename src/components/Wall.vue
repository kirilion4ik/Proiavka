<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { calm, gsap, look } from '../app.js'
import { PHOTOS } from '../photos.js'

// An endless wall of prints: drag it any way, every column wraps around on its own.
// The same photos can be opened from the keyboard in the strips below, so the wall is hidden from screen readers.
const root = ref(null)
const tiles = shallowRef([])
const COLS = 7
const GAP = 10
const order = PHOTOS.map((p, i) => [(i * 11) % PHOTOS.length, p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p)
let w = 0
let heights = []
let boxes = []
const pos = { x: 0, y: 0, vx: 0, vy: 0 }
let held = null
let seen = true
let eye

async function layout() {
  const width = root.value.clientWidth
  const height = Math.min(root.value.clientHeight, innerHeight) // until the styles arrive the box grows with its prints, without end
  w = Math.max(width * 0.19, 170)
  const list = []
  heights = []
  for (let c = 0; c < COLS; c++) {
    const own = order.filter((_, i) => i % COLS === c)
    let y = 0
    // Whole rounds only, or the same photo meets itself at the seam
    for (let k = 0; k % own.length || y < height + w * 1.8; k++) {
      const p = own[k % own.length]
      const h = (w - GAP) / p.ratio
      list.push({ p, c, y, h, key: `${c}-${k}` })
      y += h + GAP
    }
    heights[c] = y
  }
  tiles.value = list
  await nextTick()
  boxes = [...(root.value?.children || [])]
  place()
}
function place() {
  tiles.value.forEach((b, i) => {
    const x = gsap.utils.wrap(-w, COLS * w - w, b.c * w + pos.x)
    const y = gsap.utils.wrap(-b.h - GAP, heights[b.c] - b.h - GAP, b.y + pos.y * (b.c % 2 ? 1.25 : 1) + b.c * 97)
    if (boxes[i]) boxes[i].style.transform = `translate3d(${x}px,${y}px,0)`
  })
}
function step(time, delta) {
  if (!seen || document.hidden) return
  if (!held) {
    const k = delta / 16.7
    pos.x += (pos.vx - 0.45) * k
    pos.y += (pos.vy - 0.25) * k
    pos.vx *= 0.95 ** k
    pos.vy *= 0.95 ** k
  }
  place()
}
function down(e) {
  if (e.button) return
  held = { x: e.clientX, y: e.clientY, far: 0 }
  pos.vx = pos.vy = 0
}
function move(e) {
  if (!held) return
  const [dx, dy] = [e.clientX - held.x, e.clientY - held.y]
  held.far += Math.abs(dx) + Math.abs(dy)
  if (held.far > 6 && !root.value.hasPointerCapture(e.pointerId)) root.value.setPointerCapture(e.pointerId)
  Object.assign(held, { x: e.clientX, y: e.clientY })
  pos.x += dx
  pos.y += dy
  pos.vx = pos.vx * 0.6 + dx * 0.4
  pos.vy = pos.vy * 0.6 + dy * 0.4
  if (calm) place()
}
function up(e) {
  const box = held?.far <= 6 && e.target.closest('[data-i]')
  held = null
  if (box) look(PHOTOS, Number(box.dataset.i), box)
}
let size
onMounted(() => {
  layout()
  size = new ResizeObserver(layout)
  size.observe(root.value)
  if (calm) return
  eye = new IntersectionObserver(([e]) => (seen = e.isIntersecting))
  eye.observe(root.value)
  gsap.ticker.add(step)
  // The prints fly together
  pos.vx = -38
  pos.vy = 16
})
onBeforeUnmount(() => {
  size.disconnect()
  eye?.disconnect()
  gsap.ticker.remove(step)
})
</script>

<template>
  <div ref="root" class="wall" aria-hidden="true" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="held = null" @dragstart.prevent>
    <div v-for="b in tiles" :key="b.key" class="tile" :data-i="PHOTOS.indexOf(b.p)" :style="{ width: `${w - GAP}px`, height: `${b.h}px` }"><img :src="`/photos/${b.p.name}-m.webp`" alt="" decoding="async" /></div>
  </div>
</template>

<style scoped>
.wall { position: relative; overflow: hidden; cursor: grab; touch-action: pan-y; user-select: none; }
.wall:active { cursor: grabbing; }
.tile { position: absolute; left: 0; top: 0; overflow: hidden; background: var(--grey); will-change: transform; }
.tile img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.9s var(--ease); }
.tile:hover img { transform: scale(1.06); }
</style>
