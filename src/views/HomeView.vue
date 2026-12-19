<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ScrollTrigger, calm, dark, film, gsap, length, light, loadShop, locale, look, money, room, shop, t, tr } from '../app.js'
import { COVER, PHOTOS, alt, series } from '../photos.js'
import Photo from '../components/Photo.vue'
import Wake from '../components/Wake.vue'
import Wall from '../components/Wall.vue'

const root = ref(null)
const letters = computed(() => [...t('brand')])
const stage = ref(calm ? 2 : 0)
const hint = ref(-1)
const FRESH = PHOTOS.findIndex((p) => p.name === 'portrait-3') // the one print that is finished from the start
// The buttons do what a swipe does, and the scroll stops moving a strip the visitor has taken over
function slide(e, way) {
  const strip = e.currentTarget.closest('article').querySelector('.strip')
  ScrollTrigger.getAll().find((s) => s.trigger === strip)?.kill()
  strip.scrollBy({ left: way * strip.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' })
}
let peek
let ctx

// Letters near the pointer get heavier, as if the lamp warmed them.
const warm = []
function heat(e) {
  if (!warm.length) root.value.querySelectorAll('.name span').forEach((l) => warm.push([l, gsap.quickTo(l, 'fontWeight', { duration: 0.5, ease: 'power2.out' })]))
  for (const [l, to] of warm) {
    const r = l.getBoundingClientRect()
    to(Math.round(250 + 600 * Math.max(0, 1 - Math.hypot(e.clientX - r.left - r.width / 2, (e.clientY - r.top - r.height / 2) * 0.6) / (innerWidth * 0.2))))
  }
}
function follow(e) {
  if (calm || e.pointerType !== 'mouse') return
  const box = root.value.querySelector('.peek')
  peek ||= [gsap.quickTo(box, 'x', { duration: 0.7, ease: 'power3' }), gsap.quickTo(box, 'y', { duration: 0.7, ease: 'power3' })]
  peek[0](e.clientX)
  peek[1](e.clientY)
}

onMounted(async () => {
  await nextTick()
  if (calm) return
  room.scene = 1
  ctx = gsap.context((self) => {
    const q = self.selector
    gsap.fromTo(q('.name span'), { yPercent: 110, fontWeight: 900 }, { yPercent: 0, fontWeight: 250, duration: 1.5, ease: 'power4.out', stagger: 0.06, delay: 0.2 })
    gsap.from(q('.intro > *'), { y: 24, duration: 0.9, stagger: 0.08, ease: 'power3.out' })

    // Strips run sideways while the page goes down, every other one backwards. On a phone the finger moves them.
    if (!light) q('.strip').forEach((s, i) => {
      const end = () => s.scrollWidth - s.clientWidth
      gsap.fromTo(s, { scrollLeft: () => (i % 2 ? end() : 0) }, { scrollLeft: () => (i % 2 ? 0 : end()), ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: 0.4, invalidateOnRefresh: true } })
    })

    if (light) return
    // The print comes out of the tray, then somebody turns the light on
    const print = q('.print img')[0]
    const paper = { d: 0 }
    const drawn = () => gsap.set(print, film(paper.d))
    drawn()
    gsap.timeline({ scrollTrigger: { trigger: q('.tray')[0], start: 'top 60%', end: 'bottom bottom', scrub: 0.4, onUpdate: (s) => (stage.value = s.progress < 0.42 ? 0 : s.progress < 0.74 ? 1 : 2) } })
      .fromTo(q('.print'), { rotation: -5, scale: 0.86 }, { rotation: 0, scale: 1, duration: 1, ease: 'none' }, 0)
      .to(paper, { d: 1, duration: 0.72, ease: 'power1.in', onUpdate: drawn }, 0.06)
      .fromTo(room, { scene: 1 }, { scene: 0, duration: 0.1, ease: 'none', immediateRender: false }, 0.8)
  }, root.value)
  ScrollTrigger.refresh()
})
onBeforeUnmount(() => {
  ctx?.revert()
  room.scene = 0
})
</script>

<template>
  <div ref="root">
    <section class="hero" @pointermove="(e) => calm || heat(e)">
      <Wall class="prints" />
      <button v-if="!light" class="fresh" type="button" data-lit :aria-label="`${t('hero.open')}: ${alt(PHOTOS[FRESH].name)}`" @click="(e) => look(PHOTOS, FRESH, e.currentTarget)"><img :src="`/photos/${PHOTOS[FRESH].name}.webp`" alt="" /></button>
      <h1 class="name" :aria-label="t('brand')"><span v-for="(l, i) in letters" :key="i" aria-hidden="true">{{ l }}</span></h1>
      <div class="intro">
        <p class="lead">{{ t('hero.text') }}</p>
        <div><p>{{ t(light ? 'hero.hintLight' : 'hero.hint') }}</p><button class="link" type="button" @click="look(PHOTOS, FRESH, null)">{{ t('hero.browse') }}</button><Wake /></div>
        <RouterLink class="btn pick" :class="{ night: dark > 0 }" data-lit :to="{ name: 'home', params: { locale }, hash: '#kinds' }">{{ t('hero.button') }}<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 1v17M1 11l7 7 7-7" /></svg></RouterLink>
      </div>
    </section>

    <section class="rolls">
      <h2 class="hidden">{{ t('rolls') }}</h2>
      <p v-if="shop.state === 'loading'" class="wait">{{ t('loading') }}</p>
      <p v-else-if="shop.state === 'error'" class="wait">{{ t('shopError') }} <button class="link" type="button" @click="loadShop">{{ t('retry') }}</button></p>
      <article v-for="s in shop.shoots" v-else :key="s.id">
        <div class="head"><h3 class="big">{{ tr(s, 'name') }}</h3><p class="lead">{{ tr(s, 'about') }}</p></div>
        <div class="turn">
          <p>{{ t('strip.hint') }}</p>
          <button type="button" @click="slide($event, -1)"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg><span class="hidden">{{ t('strip.prev') }}: {{ tr(s, 'name') }}</span></button>
          <button type="button" @click="slide($event, 1)"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="m2 2 8 8-8 8" /></svg><span class="hidden">{{ t('strip.next') }}: {{ tr(s, 'name') }}</span></button>
        </div>
        <ul class="strip">
          <li v-for="(p, i) in series(s.slug)" :key="p.name"><button type="button" :style="{ aspectRatio: p.ratio }" @click="(e) => look(series(s.slug), i, e.currentTarget)"><img :src="`/photos/${p.name}-m.webp`" :alt="alt(p.name)" loading="lazy" /></button></li>
        </ul>
      </article>
    </section>

    <section v-if="!light" class="tray" :class="{ still: calm }">
      <div class="desk">
        <div class="print"><img src="/photos/move-1.webp" :alt="alt('move-1')" /></div>
        <ol><li v-for="(line, i) in t('tray')" :key="line" class="big" :class="{ on: stage >= i }">{{ line }}</li></ol>
      </div>
    </section>

    <section id="kinds" class="kinds" @pointermove="follow" @pointerleave="hint = -1">
      <h2>{{ t('kinds.title') }}</h2>
      <ul>
        <li v-for="(s, i) in shop.shoots" :key="s.id">
          <RouterLink :to="{ name: 'booking', params: { locale }, query: { shoot: s.slug } }" @pointerenter="hint = i" @focus="hint = i">
            <span class="big">{{ tr(s, 'name') }}</span>
            <span class="num">{{ length(s.minutes) }}, {{ t('kinds.frames', { n: s.frames }) }}</span>
            <b class="num">{{ money(s.price) }}</b>
          </RouterLink>
        </li>
      </ul>
      <div v-if="!calm" class="peek" aria-hidden="true"><Photo v-for="(s, i) in shop.shoots" :key="s.id" :name="COVER[s.slug]" sizes="260px" :class="{ on: hint === i }" /></div>
    </section>
  </div>
</template>

<style scoped>
.hero { position: relative; display: grid; grid-template-rows: minmax(0, 1fr) auto auto; height: 100svh; min-height: 540px; overflow: hidden; padding-top: var(--bar); }
.prints { height: 100%; }
.fresh { position: absolute; right: calc(var(--edge) + 6vw); top: calc(var(--bar) + 2.5svh); height: min(43svh, 34vw); aspect-ratio: 0.74; padding: 12px; border: 0; background: var(--white); box-shadow: 0 18px 40px rgb(23 10 11 / 0.4); }
.fresh img { width: 100%; height: 100%; object-fit: cover; }
.pick { gap: 0.9rem; min-height: 68px; padding-inline: 2rem; font-size: 1.3rem; }
.pick svg { width: 16px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; }
.pick.night { background: var(--white); color: var(--ink); }
.pick.night:hover { background: var(--ink); color: var(--white); }
.name { display: flex; justify-content: space-between; overflow: hidden; padding: 0.04em var(--edge) 0.1em; font-size: min(21vw, 38svh); line-height: 0.92; white-space: nowrap; }
.name span { display: inline-block; }
.intro { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) auto; gap: 1rem 3rem; align-items: center; padding: 0.6rem var(--edge) clamp(1.1rem, 3svh, 2rem); }
.intro .lead { max-width: 36ch; }
.intro p { max-width: 40ch; }

.intro > div { display: flex; flex-wrap: wrap; gap: 0 1.4rem; }
.turn { display: flex; align-items: center; gap: 6px; padding: 0 var(--edge) 0.8rem; }
.turn p { margin-right: auto; }
.turn button { display: grid; place-items: center; width: 52px; height: 44px; border: 0; border-radius: 2px; background: var(--grey); }
.turn button:hover { background: var(--ink); color: var(--white); }
.turn svg { width: 10px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; }

.rolls { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(3rem, 7vw, 6.5rem); padding: clamp(3.5rem, 8vw, 7rem) 0; }
.wait { padding: 0 var(--edge); }
.head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.6rem 3rem; padding: 0 var(--edge) 1.4rem; }
.head h3 { font-size: clamp(2.6rem, 7vw, 6.6rem); }
.head p { max-width: 34ch; }
/* A strip of film with its perforation */
.strip { position: relative; display: flex; gap: 14px; overflow-x: auto; padding: 34px var(--edge); background: var(--ink); background-image: linear-gradient(90deg, #fff 14px, transparent 0), linear-gradient(90deg, #fff 14px, transparent 0); background-size: 30px 12px; background-position: 8px 11px, 8px calc(100% - 11px); background-repeat: repeat-x; background-attachment: local; scrollbar-width: none; }
.strip::-webkit-scrollbar { display: none; }
.strip li { flex: none; }
.strip button { display: block; height: clamp(230px, 46svh, 460px); padding: 0; overflow: hidden; border: 0; background: #3a2b2c; }
.strip button:focus-visible { outline-color: #fff; }
.strip img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.9s var(--ease); }
.strip button:hover img { transform: scale(1.05); }

.tray { height: 320svh; }
.desk { position: sticky; top: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 2rem clamp(2rem, 7vw, 8rem); align-items: center; height: 100svh; overflow: hidden; padding: calc(var(--bar) + 1rem) var(--edge) 2rem; }
.print { justify-self: end; height: min(78svh, 62vw); aspect-ratio: 0.666; padding: 12px; background: var(--white); box-shadow: 0 18px 50px rgb(23 10 11 / 0.28); }
.print img { width: 100%; height: 100%; object-fit: cover; }
.tray ol { display: grid; gap: 1.6rem; }
.tray li { font-size: clamp(2.2rem, 5vw, 4.8rem); font-weight: 150; opacity: 0.62; transition: font-weight 0.9s var(--ease), opacity 0.6s; }
.tray li.on { font-weight: 600; opacity: 1; }
.tray.still { height: auto; }

.kinds { position: relative; padding: clamp(4rem, 9vw, 8rem) var(--edge); }
.kinds ul { margin-top: clamp(1.6rem, 4vw, 3.4rem); border-top: 1.5px solid var(--ink); }
.kinds li { border-bottom: 1.5px solid var(--ink); }
.kinds a { display: grid; grid-template-columns: minmax(0, 1fr) auto 9rem; align-items: baseline; gap: 0.3rem 2rem; padding: 1.3rem 0; text-decoration: none; transition: padding 0.7s var(--ease); }
.kinds a .big { font-size: clamp(2.4rem, 6vw, 5.4rem); font-weight: 200; transition: font-weight 0.5s var(--ease), color 0.3s; }
.kinds b { text-align: right; font-size: 1.4rem; font-weight: 500; white-space: nowrap; }
.kinds a:hover, .kinds a:focus-visible { padding-left: 1.5rem; }
.kinds a:hover .big, .kinds a:focus-visible .big { font-weight: 700; color: var(--red); }
.peek { position: fixed; left: 24px; top: -190px; z-index: 5; width: 250px; height: 330px; pointer-events: none; }
.peek .photo { position: absolute; inset: 0; clip-path: inset(100% 0 0); transition: clip-path 0.6s var(--ease); }
.peek .on { clip-path: inset(0); }
@media (hover: none) { .peek { display: none; } }
@media (max-width: 860px) {
  .intro { grid-template-columns: minmax(0, 1fr); gap: 0.7rem; }
  .name { font-size: 22vw; }
  .desk { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; gap: 1.2rem; padding-bottom: 1.6rem; }
  .print { justify-self: center; align-self: center; height: min(100%, 118vw); padding: 8px; }
  .tray ol { gap: 0.4rem; }
  .tray li { font-size: clamp(1.6rem, 7.4vw, 2.6rem); }
  .kinds a { grid-template-columns: minmax(0, 1fr) auto; }
  .kinds .big { grid-column: 1 / -1; }
}
</style>
