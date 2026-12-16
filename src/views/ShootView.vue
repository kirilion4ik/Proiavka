<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { api, calm, day, errorText, film, gsap, length, light, loadShop, locale, money, t, tr } from '../app.js'
import { COVER } from '../photos.js'
import Photo from '../components/Photo.vue'

const route = useRoute()
const row = ref(null)
const error = ref('')
const asking = ref(false)
const busy = ref(false)
const root = ref(null)
// The print on this page is as far out as the order itself.
const DEPTH = { new: 0.3, shot: 0.62, ready: 1, cancelled: 0.08 }
const depth = computed(() => DEPTH[row.value?.status] ?? 0)

async function load() {
  error.value = ''
  try {
    row.value = await api(`/bookings/${route.params.token}`)
  } catch (e) {
    error.value = e.status === 404 ? t('shoot.missing') : errorText(e)
  }
}
async function cancel() {
  busy.value = true
  let failed = ''
  try {
    await api(`/bookings/${route.params.token}/cancel`, { method: 'POST', body: {} })
    loadShop()
  } catch (e) {
    failed = errorText(e)
  }
  await load()
  error.value ||= failed
  asking.value = busy.value = false
}
const shown = { d: 0 }
watch(depth, (d) => {
  const img = root.value?.querySelector('.cover img')
  if (img) gsap.to(shown, { d, duration: calm ? 0 : 2.4, ease: 'power2.out', onUpdate: () => gsap.set(img, film(shown.d)) })
}, { flush: 'post' })
onMounted(async () => {
  await load()
  await nextTick()
  if (calm || !row.value || !root.value) return
  gsap.fromTo(root.value.querySelector('h1'), { fontWeight: 100 }, { fontWeight: 650, duration: 2.2, ease: 'power2.out' })
  gsap.from(root.value.querySelectorAll('.info > *'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
})
</script>

<template>
  <section ref="root" class="page">
    <template v-if="row">
      <Photo class="cover" :name="COVER[row.slug]" sizes="(max-width: 860px) 100vw, 40vw" eager />
      <div class="info">
        <h1>{{ t(`shoot.${row.status}`) }}</h1>
        <p class="lead">{{ t(`shoot.about.${light && row.status === 'new' ? 'newLight' : row.status}`) }}</p>
        <dl v-if="row.status !== 'cancelled'" class="num">
          <div><dt>{{ t('shoot.what') }}</dt><dd>{{ tr(row, 'name') }}, {{ length(row.minutes) }}, {{ t('kinds.frames', { n: row.frames }) }}</dd></div>
          <div><dt>{{ t('shoot.when') }}</dt><dd>{{ day(row.date, { weekday: 'long', day: 'numeric', month: 'long' }) }}, {{ row.slot }}:00</dd></div>
          <div><dt>{{ t('shoot.where') }}</dt><dd>{{ t('foot.address') }}</dd></div>
          <div><dt>{{ t('shoot.price') }}</dt><dd>{{ money(row.price) }}</dd></div>
          <div v-if="row.idea"><dt>{{ t('booking.idea') }}</dt><dd class="idea">{{ row.idea }}</dd></div>
        </dl>
        <p v-if="row.status === 'new'">{{ t('shoot.keep') }}</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div v-if="row.can_cancel" class="act">
          <button v-if="!asking" class="btn btn--quiet" type="button" @click="asking = true">{{ t('shoot.cancel') }}</button>
          <template v-else>
            <p>{{ t('shoot.sure') }}</p>
            <button class="btn" type="button" @click="asking = false">{{ t('shoot.no') }}</button>
            <button class="btn btn--quiet" type="button" :disabled="busy" @click="cancel">{{ t('shoot.yes') }}</button>
          </template>
        </div>
        <RouterLink v-else class="btn" :to="{ name: 'booking', params: { locale } }">{{ t('shoot.again') }}</RouterLink>
      </div>
    </template>
    <div v-else-if="error" class="info"><p class="lead" role="alert">{{ error }}</p><button class="btn" type="button" @click="load">{{ t('retry') }}</button></div>
    <p v-else>{{ t('loading') }}</p>
  </section>
</template>

<style scoped>
.page { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); gap: 2rem clamp(2rem, 6vw, 6rem); align-items: center; min-height: 100svh; }
.cover { height: min(78svh, 900px); background: var(--white); box-shadow: 0 0 0 1px #e2e2e2, 0 18px 50px rgb(23 10 11 / 0.2); }
.cover :deep(img) { filter: contrast(0.25) brightness(3) saturate(0); }
.info { display: grid; justify-items: start; gap: 1.4rem; overflow-wrap: anywhere; }
h1 { font-weight: 650; font-size: clamp(2.5rem, 5.6vw, 5.4rem); }
dl { width: 100%; border-top: 1px solid var(--line); }
dl div { display: grid; grid-template-columns: 8rem minmax(0, 1fr); gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
dt { color: var(--soft); }
dd { font-weight: 500; }
.idea { white-space: pre-line; }
.act { display: flex; flex-wrap: wrap; align-items: center; gap: 0.8rem 1rem; }
.act p { width: 100%; font-size: 1.2rem; font-weight: 600; }
@media (max-width: 860px) { .page { grid-template-columns: minmax(0, 1fr); } .cover { height: 48svh; } dl div { grid-template-columns: 6.5rem minmax(0, 1fr); } }
</style>
