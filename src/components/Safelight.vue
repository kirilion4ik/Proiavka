<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { dark, gsap } from '../app.js'

// A red sheet multiplied over the whole page. The pointer rubs holes in it, and the red slowly closes them.
const el = ref(null)
const STEP = 6 // one canvas pixel per six on screen: soft edges for free
let ctx
let tick = 0
let moved = 0
let press = 0
const at = { x: innerWidth * 0.5, y: innerHeight * 0.4 }
const seen = { ...at }

function size() {
  el.value.width = Math.ceil(innerWidth / STEP)
  el.value.height = Math.ceil(innerHeight / STEP)
  ctx.fillStyle = '#f5322d'
  ctx.fillRect(0, 0, el.value.width, el.value.height)
}
function move(e) {
  moved = performance.now()
  at.x = e.clientX
  at.y = e.clientY
  if (e.type === 'pointerdown') press = 1
}
function draw(time) {
  if (document.hidden) return
  // Nobody moves: the lamp wanders by itself.
  if (performance.now() - moved > 2200) {
    at.x = innerWidth * (0.5 + 0.34 * Math.sin(time * 0.55))
    at.y = innerHeight * (0.4 + 0.26 * Math.sin(time * 0.83 + 1))
  }
  const from = { ...seen }
  seen.x += (at.x - seen.x) * 0.2
  seen.y += (at.y - seen.y) * 0.2
  press *= 0.94
  if (tick++ % 5 === 0) {
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = 'rgba(245,50,45,.15)'
    ctx.fillRect(0, 0, el.value.width, el.value.height)
  }
  const r = (Math.min(innerWidth, 1100) * 0.15 * (1 + press * 1.4)) / STEP
  ctx.globalCompositeOperation = 'destination-out'
  const n = Math.max(1, Math.ceil(Math.hypot(seen.x - from.x, seen.y - from.y) / 40))
  for (let i = 1; i <= n; i++) {
    const [x, y] = [(from.x + ((seen.x - from.x) * i) / n) / STEP, (from.y + ((seen.y - from.y) * i) / n) / STEP]
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r)
    g.addColorStop(0, 'rgba(0,0,0,.5)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // What is marked data-lit stays in its own colours. Nothing may open under the header.
  ctx.fillStyle = '#000'
  for (const it of document.querySelectorAll('[data-lit]')) {
    const b = it.getBoundingClientRect()
    if (b.bottom < 0 || b.top > innerHeight) continue
    const top = Math.max(b.top, 80)
    ctx.fillRect(b.left / STEP, top / STEP, b.width / STEP, Math.max(b.bottom - top, 0) / STEP)
  }
}

let on = false
function run(yes) {
  if (yes === on) return
  on = yes
  yes ? gsap.ticker.add(draw) : gsap.ticker.remove(draw)
}
onMounted(() => {
  ctx = el.value.getContext('2d')
  size()
  addEventListener('resize', size)
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', move, { passive: true })
  watch(dark, (v) => run(v > 0), { immediate: true })
})
onBeforeUnmount(() => {
  run(false)
  removeEventListener('resize', size)
  removeEventListener('pointermove', move)
  removeEventListener('pointerdown', move)
})
</script>

<template><canvas v-show="dark > 0" ref="el" class="safelight" :style="{ opacity: dark }" aria-hidden="true" /></template>

<style scoped>
.safelight { position: fixed; inset: 0; z-index: 40; width: 100vw; height: 100lvh; pointer-events: none; mix-blend-mode: multiply; }
</style>
