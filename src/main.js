import { createApp, nextTick } from 'vue'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import { LOCALES, calm, loadShop, locale, t } from './app.js'
import App from './App.vue'
import '@fontsource-variable/geologica'
import './styles.css'

const children = [
  { path: '', name: 'home', component: () => import('./views/HomeView.vue') },
  { path: 'booking', name: 'booking', component: () => import('./views/BookingView.vue') },
  { path: 'shoot/:token', name: 'shoot', component: () => import('./views/ShootView.vue'), meta: { hidden: true } },
  { path: 'admin', name: 'admin', component: () => import('./views/AdminView.vue'), meta: { hidden: true } },
  { path: ':rest(.*)*', name: 'lost', component: () => import('./views/LostView.vue'), meta: { hidden: true } }
]
const first = () => localStorage.getItem('proiavka_locale') || (/^(uk|ru)/.test(navigator.language) ? 'uk' : 'en')
const samePage = (a, b) => a.name === b.name

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: () => `/${LOCALES.includes(first()) ? first() : 'uk'}` },
    { path: '/:locale(uk|en)', component: RouterView, children },
    { path: '/:rest(.*)*', redirect: (to) => `/uk/${to.params.rest.join('/')}` }
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: calm || to.name !== from.name ? 'auto' : 'smooth' }
    return samePage(to, from) ? undefined : { top: 0 }
  }
})

// Page change: the new page is laid over the old one like a sheet of paper.
let ready
router.beforeResolve(async (to, from) => {
  locale.value = to.params.locale
  if (calm || !from.name || samePage(to, from) || !document.startViewTransition) return
  await nextTick()
  await new Promise((go) => {
    const change = document.startViewTransition(() => new Promise((done) => {
      ready = done
      go()
    }))
    change.ready.catch(() => {})
  })
})
router.onError(() => ready?.())
router.afterEach(async (to) => {
  localStorage.setItem('proiavka_locale', locale.value)
  document.documentElement.lang = locale.value
  document.title = t(`seo.${to.name}`)
  document.querySelector('meta[name=description]').content = t('seo.description')
  const robots = document.querySelector('meta[name=robots]')
  if (to.meta.hidden && !robots) document.head.append(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' }))
  else if (!to.meta.hidden) robots?.remove()
  await nextTick()
  setTimeout(() => ready?.(), 40) // the router scrolls first
})

loadShop()
createApp(App).use(router).mount('#app')
