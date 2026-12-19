import { computed, reactive, ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import uk from './locales/uk.json'
import en from './locales/en.json'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
export { gsap, ScrollTrigger }

// ---------- language

const texts = { uk, en }
export const LOCALES = ['uk', 'en']
export const locale = ref('uk')
export function t(key, vars = {}, other = key) {
  const s = key.split('.').reduce((o, k) => o?.[k], texts[locale.value])
  return typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s ?? other
}
export const tr = (row, field) => row?.[`${field}_${locale.value}`] ?? ''
const tag = computed(() => (locale.value === 'uk' ? 'uk-UA' : 'en-GB'))
export const money = (n) => `${new Intl.NumberFormat(tag.value).format(n)} ₴`
export const count = (key, n) => t(`count.${key}.${new Intl.PluralRules(tag.value).select(n)}`, { n })
// dates are plain YYYY-MM-DD strings
export const day = (date, options = { day: 'numeric', month: 'long' }) =>
  new Intl.DateTimeFormat(tag.value, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00Z`))

export const length = (minutes) => (minutes % 60 ? t('hours', { n: new Intl.NumberFormat(tag.value).format(minutes / 60) }) : count('hours', minutes / 60))

// ---------- api

export async function api(path, { method = 'GET', body } = {}) {
  let res
  let data = null
  try {
    res = await fetch(`/api${path}`, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) })
    data = await res.json()
  } catch {}
  if (!res?.ok || !data) throw Object.assign(new Error(data?.error || 'network'), { status: res?.status, fields: data?.fields })
  return data
}
export const errorText = (e) => t(`errors.${uk.errors[e.message] ? e.message : 'server_error'}`)

export const shop = reactive({ state: 'loading', shoots: [], days: [] })
export async function loadShop() {
  if (!shop.shoots.length) shop.state = 'loading'
  try {
    Object.assign(shop, await api('/shop'), { state: 'ready' })
  } catch {
    if (!shop.shoots.length) shop.state = 'error'
  }
}

// ---------- motion: the system setting decides until the visitor uses the switch. index.html reads both before the first paint.

const KEY = 'proiavka_motion'
const asked = new URLSearchParams(location.search).get('motion')
if (asked === 'on' || asked === 'off') localStorage.setItem(KEY, asked)
export const calm = document.documentElement.classList.contains('calm')
export const hushed = calm && !localStorage.getItem(KEY) // off only because of the system
export function setMotion(on) {
  localStorage.setItem(KEY, on ? 'on' : 'off')
  const url = new URL(location.href)
  url.searchParams.delete('motion')
  history.replaceState(history.state, '', url)
  location.reload()
}

// ---------- way back to the portfolio

export const portfolio = () => `https://kirilion${import.meta.env.VITE_COPY ?? ''}.kirilion4ik0608.workers.dev/${locale.value}#proiavka`

// ---------- the red light of the darkroom. `scene` follows the page, `lamp` is the visitor's switch.

// On phones the light is always on and nothing develops, by the owner's choice.
export const light = matchMedia('(max-width: 860px), (hover: none)').matches
export const room = reactive({ scene: 0, lamp: calm || light })
export const dark = computed(() => (room.lamp ? 0 : room.scene))

// How far a photo has come out on the paper, 0 to 1
export const film = (d) => ({ filter: light ? 'none' : `contrast(${0.25 + 0.75 * d}) brightness(${3 - 2 * d}) saturate(${d})` })
export const develop = (img, vars = {}) => gsap.fromTo(img, film(0), { ...film(1), duration: 1.5, ease: 'power2.out', clearProps: 'filter', ...vars })

export const viewer = reactive({ list: [], at: -1, from: null })
export const look = (list, at, el) => Object.assign(viewer, { list, at, from: el?.getBoundingClientRect() || null })
