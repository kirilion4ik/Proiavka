<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, calm, day, develop, errorText, length, loadShop, locale, money, shop, t, tr } from '../app.js'
import { COVER } from '../photos.js'
import DemoNote from '../components/DemoNote.vue'
import Photo from '../components/Photo.vue'
import Week from '../components/Week.vue'

const route = useRoute()
const router = useRouter()
const el = ref(null)
const form = reactive({ shoot: null, date: String(route.query.date || ''), slot: Number(route.query.slot) || null, name: '', phone: '', idea: '', agree: false })
const fields = ref({})
const error = ref('')
const busy = ref(false)
const shoot = computed(() => shop.shoots.find((s) => s.id === form.shoot))
const free = computed(() => shop.days.find((d) => d.date === form.date)?.slots || [])

watch(() => shop.shoots, (list) => { if (!shoot.value) form.shoot = (list.find((s) => s.slug === route.query.shoot) || list[0])?.id }, { immediate: true })
// Someone else can take the hour while the form is open.
watch(() => shop.days, (days) => { if (!free.value.length) form.date = days.find((d) => d.slots.length)?.date || '' }, { immediate: true })
watch(free, (s) => { if (!s.includes(form.slot)) form.slot = null }, { immediate: true })
// The choice lives in the address: reload, "back" and the language switch keep it. Personal details never go there.
watch(() => [shoot.value?.slug, form.date, form.slot], ([slug, date, slot]) => {
  if (slug && route.name === 'booking') router.replace({ query: { shoot: slug, date: date || undefined, slot: slot || undefined }, hash: route.hash })
}, { immediate: true })
const fill = () => Object.assign(form, { name: t('demoNote.name'), phone: '+380 00 000 00 00', agree: true })
watch(shoot, async () => {
  await nextTick()
  const img = el.value?.querySelector('.cover img')
  if (img && !calm) develop(img, { duration: 1.1 })
}, { flush: 'post' })

async function send() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  fields.value = {}
  try {
    const { token } = await api('/bookings', { method: 'POST', body: { ...form } })
    await router.push({ name: 'shoot', params: { locale: locale.value, token } })
    loadShop() // only after the page has changed: the new days would rewrite the address and cancel the move
  } catch (e) {
    error.value = errorText(e)
    fields.value = e.fields || (e.message === 'slot_gone' ? { slot: 'required' } : {})
    if (e.status === 409) await loadShop()
    await nextTick()
    el.value?.querySelector('[aria-invalid=true], [data-bad] input:not(:disabled)')?.focus()
  }
  busy.value = false
}
</script>

<template>
  <section ref="el" class="page">
    <div class="main">
      <h1>{{ t('booking.title') }}</h1>
      <p class="lead">{{ t('booking.lead') }}</p>
      <div :data-live="t('loading')">
        <p v-if="shop.state === 'loading'" role="status">{{ t('loading') }}</p>
        <p v-else-if="shop.state === 'error'" role="alert">{{ t('shopError') }} <button class="link" type="button" @click="loadShop">{{ t('retry') }}</button></p>
        <form v-else-if="shoot" novalidate @input="fields = {}; error = ''" @submit.prevent="send">
          <fieldset>
            <legend>{{ t('booking.shoot') }}</legend>
            <div class="kinds"><label v-for="s in shop.shoots" :key="s.id" class="pick"><input v-model="form.shoot" type="radio" name="shoot" :value="s.id" /><span>{{ tr(s, 'name') }}</span></label></div>
            <p class="num"><strong>{{ money(shoot.price) }}</strong>, {{ length(shoot.minutes) }}, {{ t('kinds.frames', { n: shoot.frames }) }}</p>
          </fieldset>
          <fieldset>
            <legend>{{ t('booking.day') }}</legend>
            <Week v-model="form.date" />
          </fieldset>
          <fieldset :data-bad="fields.slot ? '' : null">
            <legend>{{ t('booking.slot') }}<span class="num">, {{ form.date ? day(form.date) : '' }}</span></legend>
            <div v-if="free.length" class="slots num"><label v-for="s in free" :key="s" class="pick"><input v-model="form.slot" type="radio" name="slot" :value="s" /><span>{{ s }}:00</span></label></div>
            <p v-else>{{ t('booking.full') }}</p>
            <p v-if="fields.slot" class="error">{{ t('fields.slot') }}</p>
          </fieldset>
          <p class="sum num" aria-live="polite"><span>{{ tr(shoot, 'name') }}, {{ form.date ? day(form.date, { weekday: 'short', day: 'numeric', month: 'long' }) : '' }}<template v-if="form.slot">, {{ form.slot }}:00</template><template v-else>. <em>{{ t('fields.slot') }}</em></template></span><strong>{{ money(shoot.price) }}</strong></p>
          <DemoNote @fill="fill" />
          <div class="grid">
            <label class="field"><span>{{ t('booking.name') }}</span><input v-model="form.name" class="input" autocomplete="off" maxlength="80" :placeholder="t('demoNote.name')" :aria-invalid="!!fields.name" /><span v-if="fields.name" class="error">{{ t('fields.name') }}</span></label>
            <label class="field"><span>{{ t('booking.phone') }}</span><input v-model="form.phone" class="input num" type="tel" autocomplete="off" maxlength="32" placeholder="+380 00 000 00 00" :aria-invalid="!!fields.phone" /><span v-if="fields.phone" class="error">{{ t('fields.phone') }}</span></label>
            <label class="field wide"><span>{{ t('booking.idea') }}</span><textarea v-model="form.idea" class="input" maxlength="500" /><small>{{ t('booking.ideaHint') }}</small></label>
            <label class="check wide"><input v-model="form.agree" type="checkbox" :aria-invalid="!!fields.agree" /><span>{{ t('booking.agree') }}<span v-if="fields.agree" class="error"><br />{{ t('fields.agree') }}</span></span></label>
          </div>
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <button class="btn num" type="submit" :disabled="busy">{{ busy ? t('booking.sending') : t('booking.send', { price: money(shoot.price) }) }}</button>
          <p>{{ t('booking.pay') }}</p>
        </form>
      </div>
    </div>
    <aside v-if="shoot" :data-live="''">
      <Photo :key="shoot.slug" class="cover" :name="COVER[shoot.slug]" sizes="(max-width: 960px) 100vw, 40vw" />
      <p>{{ tr(shoot, 'about') }}</p>
    </aside>
  </section>
</template>

<style scoped>
.page { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.7fr); gap: 2rem clamp(2rem, 6vw, 6rem); align-items: start; min-height: 100svh; padding-top: calc(var(--bar) + clamp(0.6rem, 2.4vw, 2.4rem)); }
.main { min-width: 0; }
h1 { font-size: clamp(2rem, 5vw, 4.6rem); }
.lead { margin: 0.5rem 0 1.2rem; }
[data-live] { min-height: 60svh; }
aside { position: sticky; top: calc(var(--bar) + 1rem); display: grid; gap: 0.9rem; }
.cover { height: calc(100svh - var(--bar) - 7rem); min-height: 380px; }
form { display: grid; gap: 1.5rem; }
form > .btn { justify-self: start; }
fieldset { display: grid; gap: 0.7rem; }
legend { margin-bottom: 0.5rem; font-size: 1.15rem; font-weight: 600; }
legend span { font-weight: 400; }
form :deep(.pick) { position: relative; display: block; }
form :deep(.pick input) { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
form :deep(.pick input:disabled) { cursor: default; }
form :deep(.pick > span) { display: grid; align-content: center; min-height: 52px; padding: 0.3rem 0.4rem; border-radius: 2px; background: var(--grey); font-weight: 500; line-height: 1.2; text-align: center; transition: background-color 0.3s, color 0.3s; }
form :deep(.pick small) { font-size: 0.88rem; font-weight: 400; }
form :deep(.pick input:hover:not(:disabled) + span) { background: #dcd6d6; }
form :deep(.pick input:disabled + span) { background: none; color: var(--soft); text-decoration: line-through; }
form :deep(.pick input:checked + span) { background: var(--red); color: var(--white); font-weight: 750; box-shadow: inset 0 0 0 3px var(--red), inset 0 0 0 5px var(--white); }
form :deep(.pick input:focus-visible + span) { outline: 3px solid var(--ink); outline-offset: 2px; }
.kinds { display: flex; flex-wrap: wrap; gap: 4px; }
.kinds .pick { flex: 1 1 auto; }
.kinds .pick span { padding-inline: 0.9rem; font-size: 1.1rem; }
.slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(5.4rem, 1fr)); gap: 4px; }
.slots .pick span { font-size: 1.2rem; }
/* The choice stays in sight while the rest of the form is filled in */
.sum { position: sticky; bottom: 0; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 0.2rem 1rem; margin: 0 calc(var(--edge) * -1); padding: 0.8rem var(--edge) calc(0.8rem + env(safe-area-inset-bottom)); background: var(--ink); color: var(--white); line-height: 1.3; }
.sum em { font-style: normal; text-decoration: underline; text-underline-offset: 0.25em; }
.sum strong { font-size: 1.2rem; white-space: nowrap; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.3rem 1.2rem; align-items: start; }
.wide { grid-column: 1 / -1; }
@media (min-width: 961px) { .sum { margin: 0; border-radius: 2px; } }
@media (max-width: 960px) { .page { grid-template-columns: minmax(0, 1fr); } aside { position: static; min-height: 0; } .cover { height: 60svh; min-height: 260px; } }
@media (max-width: 620px) { .grid { grid-template-columns: minmax(0, 1fr); } form > .btn { justify-self: stretch; } .lead { font-size: 1rem; line-height: 1.4; margin: 0.35rem 0 0.8rem; } form { gap: 1.1rem; } legend { margin-bottom: 0.35rem; } }
@media (max-height: 460px) { .sum { position: static; } }
</style>
