<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, calm, day, develop, errorText, length, loadShop, locale, money, shop, t, tr } from '../app.js'
import { COVER } from '../photos.js'
import Photo from '../components/Photo.vue'

const route = useRoute()
const router = useRouter()
const el = ref(null)
const form = reactive({ shoot: null, date: '', slot: null, name: '', phone: '', idea: '', agree: false })
const fields = ref({})
const error = ref('')
const busy = ref(false)
const shoot = computed(() => shop.shoots.find((s) => s.id === form.shoot))
const free = computed(() => shop.days.find((d) => d.date === form.date)?.slots || [])

watch(() => shop.shoots, (list) => { if (!shoot.value) form.shoot = (list.find((s) => s.slug === route.query.shoot) || list[0])?.id }, { immediate: true })
// Someone else can take the hour while the form is open.
watch(() => shop.days, (days) => { if (!free.value.length) form.date = days.find((d) => d.slots.length)?.date || '' }, { immediate: true })
watch(free, (s) => { if (!s.includes(form.slot)) form.slot = null })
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
    loadShop()
    await router.push({ name: 'shoot', params: { locale: locale.value, token } })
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
    <p v-if="shop.state === 'loading'">{{ t('loading') }}</p>
    <p v-else-if="shop.state === 'error'">{{ t('shopError') }} <button class="link" type="button" @click="loadShop">{{ t('retry') }}</button></p>
    <template v-else-if="shoot">
      <aside><Photo :key="shoot.slug" class="cover" :name="COVER[shoot.slug]" sizes="(max-width: 960px) 100vw, 40vw" eager /></aside>
      <form novalidate @input="fields = {}; error = ''" @submit.prevent="send">
        <h1>{{ t('booking.title') }}</h1>
        <fieldset>
          <legend>{{ t('booking.shoot') }}</legend>
          <div class="kinds"><label v-for="s in shop.shoots" :key="s.id" class="pick"><input v-model="form.shoot" type="radio" name="shoot" :value="s.id" /><span class="big">{{ tr(s, 'name') }}</span></label></div>
          <p>{{ tr(shoot, 'about') }}</p>
          <p class="num"><strong>{{ money(shoot.price) }}</strong>, {{ length(shoot.minutes) }}, {{ t('kinds.frames', { n: shoot.frames }) }}</p>
        </fieldset>
        <fieldset>
          <legend>{{ t('booking.day') }}</legend>
          <div class="days num"><label v-for="d in shop.days" :key="d.date" class="pick"><input v-model="form.date" type="radio" name="date" :value="d.date" :disabled="!d.slots.length" /><span><small>{{ day(d.date, { weekday: 'short' }) }}</small>{{ day(d.date, { day: 'numeric', month: 'short' }) }}</span></label></div>
        </fieldset>
        <fieldset :data-bad="fields.slot ? '' : null">
          <legend>{{ t('booking.slot') }}</legend>
          <div v-if="free.length" class="slots num"><label v-for="s in free" :key="s" class="pick"><input v-model="form.slot" type="radio" name="slot" :value="s" /><span>{{ s }}:00</span></label></div>
          <p v-else>{{ t('booking.full') }}</p>
          <p v-if="fields.slot" class="error">{{ t('fields.slot') }}</p>
        </fieldset>
        <div class="grid">
          <label class="field"><span>{{ t('booking.name') }}</span><input v-model="form.name" class="input" autocomplete="name" maxlength="80" :aria-invalid="!!fields.name" /><span v-if="fields.name" class="error">{{ t('fields.name') }}</span></label>
          <label class="field"><span>{{ t('booking.phone') }}</span><input v-model="form.phone" class="input num" type="tel" autocomplete="tel" maxlength="32" placeholder="+380" :aria-invalid="!!fields.phone" /><span v-if="fields.phone" class="error">{{ t('fields.phone') }}</span></label>
          <label class="field wide"><span>{{ t('booking.idea') }}</span><textarea v-model="form.idea" class="input" maxlength="500" /><small>{{ t('booking.ideaHint') }}</small></label>
          <label class="check wide"><input v-model="form.agree" type="checkbox" :aria-invalid="!!fields.agree" /><span>{{ t('booking.agree') }}<span v-if="fields.agree" class="error"><br />{{ t('fields.agree') }}</span></span></label>
        </div>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn num" type="submit" :disabled="busy">{{ busy ? t('booking.sending') : t('booking.send', { price: money(shoot.price) }) }}</button>
        <p>{{ t('booking.pay') }}</p>
      </form>
    </template>
  </section>
</template>

<style scoped>
.page { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); gap: 2rem clamp(2rem, 6vw, 6rem); align-items: start; min-height: 100svh; padding-top: calc(var(--bar) + 1rem); }
aside { position: sticky; top: calc(var(--bar) + 1rem); }
.cover { height: calc(100svh - var(--bar) - 2rem); min-height: 420px; }
form { display: grid; gap: 2.2rem; min-width: 0; padding-top: clamp(1rem, 4vw, 3rem); }
form > .btn { justify-self: start; }
fieldset { display: grid; gap: 0.8rem; }
legend { margin-bottom: 0.7rem; font-size: 1.25rem; font-weight: 600; }
.pick { position: relative; display: block; }
.pick input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.pick input:disabled { cursor: default; }
.pick input:focus-visible + span { outline: 3px solid var(--red); outline-offset: 3px; }
.kinds { display: flex; flex-wrap: wrap; gap: 0.2rem 1.8rem; }
.kinds span { display: block; padding: 0.15em 0; font-size: clamp(1.9rem, 3.4vw, 3rem); font-weight: 200; transition: font-weight 0.5s var(--ease), color 0.3s; }
.kinds input:hover + span { font-weight: 450; }
.kinds input:checked + span { font-weight: 700; color: var(--red); }
.days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
.days span, .slots span { display: grid; align-content: center; min-height: 64px; padding: 0.3rem 0.2rem; border-radius: 2px; background: var(--grey); font-weight: 500; line-height: 1.25; text-align: center; transition: background-color 0.3s, color 0.3s; }
.days small { font-size: 0.88rem; font-weight: 350; }
.slots { display: flex; gap: 4px; }
.slots .pick { flex: 0 1 130px; }
.slots span { min-height: 56px; font-size: 1.2rem; }
.days input:hover:not(:disabled) + span, .slots input:hover + span { background: #dcd6d6; }
.days input:disabled + span { background: none; color: var(--soft); text-decoration: line-through; }
.days input:checked + span, .slots input:checked + span { background: var(--red) !important; color: var(--white); }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.3rem 1.2rem; align-items: start; }
.wide { grid-column: 1 / -1; }
@media (max-width: 960px) { .page { grid-template-columns: minmax(0, 1fr); } aside { position: static; order: 2; } .cover { height: 46svh; min-height: 260px; } form { padding-top: 0; gap: 1.8rem; } }
@media (max-width: 620px) { .kinds { gap: 0 1.2rem; } .kinds span { font-size: min(1.6rem, 7vw); padding: 0.35em 0; } .days { grid-template-columns: repeat(4, minmax(0, 1fr)); } .grid { grid-template-columns: minmax(0, 1fr); } form > .btn { justify-self: stretch; } }
</style>
