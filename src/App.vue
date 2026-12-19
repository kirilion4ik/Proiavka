<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { LOCALES, ScrollTrigger, calm, gsap, light, locale, portfolio, room, setMotion, t } from './app.js'
import Safelight from './components/Safelight.vue'
import Viewer from './components/Viewer.vue'

const route = useRoute()
const foot = ref(null)
const admin = computed(() => route.name === 'admin')
const params = computed(() => ({ locale: locale.value }))
// The same page in the other language, with its choices and its place
const there = (l) => ({ name: route.name || 'home', params: { ...route.params, locale: l }, query: route.query, hash: route.hash })

// The header leaves while reading down and comes back on the way up.
const away = ref(false)
let last = 0
let size
let ctx
function scrolled() {
  const y = scrollY
  if (Math.abs(y - last) < 7) return
  away.value = y > last && y > 200
  last = y
}
onMounted(() => {
  addEventListener('scroll', scrolled, { passive: true })
  // Late data changes the page height, so the scroll scenes have to be measured again.
  let wait
  size = new ResizeObserver(() => {
    clearTimeout(wait)
    wait = setTimeout(() => ScrollTrigger.refresh(), 150)
  })
  size.observe(document.body)
  if (calm) return
  ctx = gsap.context(() => {
    gsap.fromTo('h2', { fontWeight: 100 }, { fontWeight: 800, ease: 'none', scrollTrigger: { trigger: foot.value, start: 'top 90%', end: 'bottom bottom', scrub: 0.5 } })
  }, foot.value)
})
onBeforeUnmount(() => {
  removeEventListener('scroll', scrolled)
  size.disconnect()
  ctx?.revert()
})
</script>

<template>
  <header class="bar" :class="{ away }" @focusin="away = false">
    <RouterLink class="brand" :to="{ name: 'home', params }">{{ t('brand') }}</RouterLink>
    <button v-if="!calm && !light && room.scene > 0" class="lamp" type="button" role="switch" :aria-checked="room.lamp" @click="room.lamp = !room.lamp"><i aria-hidden="true" />{{ t('nav.light') }}</button>
    <div class="langs" role="group" :aria-label="t('nav.language')">
      <RouterLink v-for="l in LOCALES" :key="l" :to="there(l)" replace :lang="l" :hreflang="l">{{ l === 'uk' ? 'Укр' : 'Eng' }}</RouterLink>
    </div>
    <RouterLink v-if="!admin" class="go" :to="{ name: 'booking', params }">{{ t('nav.book') }}</RouterLink>
  </header>

  <main><RouterView /></main>

  <footer ref="foot" class="foot" :class="{ plain: admin }">
    <template v-if="!admin">
      <h2>{{ t('foot.title') }}</h2>
      <p class="lead num">{{ t('foot.address') }}<br />{{ t('foot.hours') }}<br /><a href="tel:+380440000000">+380 44 000 00 00</a></p>
    </template>
    <div class="small">
      <p>{{ t('demo') }}</p>
      <a class="link" :href="portfolio()">{{ t('back') }}</a>
      <button class="link" type="button" @click="setMotion(calm)">{{ t(calm ? 'motion.on' : 'motion.off') }}</button>
    </div>
  </footer>

  <Viewer />
  <Safelight v-if="!calm && !light" />
</template>

<style scoped>
.bar { position: fixed; inset: 0 0 auto; z-index: 20; display: flex; align-items: center; gap: 0.4rem 1.6rem; height: var(--bar); padding: 0 var(--edge); background: var(--white); transition: transform 0.6s var(--ease); view-transition-name: bar; }
.bar.away { transform: translateY(-100%); }
.brand { margin-right: auto; font-size: 1.5rem; font-weight: 650; letter-spacing: -0.03em; text-decoration: none; }
.lamp { display: inline-flex; align-items: center; gap: 0.7rem; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 500; }
.lamp i { position: relative; width: 46px; height: 26px; border: 2px solid var(--ink); border-radius: 13px; }
.lamp i::after { content: ''; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--ink); transition: transform 0.4s var(--ease); }
.lamp[aria-checked='true'] i::after { transform: translateX(20px); }
.langs { display: flex; }
.langs a { display: inline-grid; place-items: center; color: inherit; text-decoration: none; min-width: 44px; min-height: 44px; border: 0; background: none; font-size: 0.95rem; font-weight: 500; }
.langs a[aria-current] { text-decoration: underline; text-underline-offset: 0.35em; text-decoration-thickness: 2px; }
.go { display: inline-flex; align-items: center; min-height: 44px; padding: 0 1.2rem; border-radius: 2px; background: var(--ink); color: var(--white); font-weight: 500; text-decoration: none; transition: background-color 0.35s; }
.go:hover { background: var(--red); }

.foot { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 3rem; align-items: end; overflow: hidden; padding: clamp(4rem, 10vw, 9rem) var(--edge) 1.6rem; background: var(--red); color: var(--white); }
.foot h2 { font-size: clamp(2.8rem, 9vw, 9rem); }
.small { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.4rem 2rem; padding-top: 1.2rem; border-top: 1px solid var(--line); }
.small p { max-width: 78ch; }
.foot.plain { padding: 1.2rem var(--edge); background: var(--white); color: var(--ink); }
@media (max-width: 860px) {
  .bar { gap: 0.5rem; }
  .brand { font-size: 1.25rem; }
  .go { padding: 0 0.8rem; }
  .foot { grid-template-columns: minmax(0, 1fr); gap: 2rem; }
}
/* Not enough room for everything: the word goes, the switch stays */
@media (max-width: 520px) { .lamp { font-size: 0; } .langs a { min-width: 40px; } }
@media (max-width: 359px) { .brand { font-size: 1.05rem; } .langs a { min-width: 34px; font-size: 0.85rem; } .lamp ~ .go { display: none; } }
</style>
