<script setup>
import { computed, ref, watch } from 'vue'
import { day, shop, t } from '../app.js'

// One week at a time. The chosen day may stay in another week, the summary of the form keeps showing it.
const date = defineModel({ type: String })
const at = ref(0)
const weeks = computed(() => shop.days.flatMap((_, i, all) => (i % 7 ? [] : [all.slice(i, i + 7)])))
const week = computed(() => weeks.value[at.value] || [])
watch(() => date.value, (d) => { at.value = Math.max(0, weeks.value.findIndex((w) => w.some((x) => x.date === d))) }, { immediate: true })
const short = (d) => day(d, { day: 'numeric', month: 'short' })
</script>

<template>
  <div class="week num">
    <div class="turn">
      <button type="button" :disabled="!at" @click="at--"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg><span class="hidden">{{ t('booking.before') }}</span></button>
      <p aria-live="polite">{{ short(week[0].date) }} – {{ short(week.at(-1).date) }}</p>
      <button type="button" :disabled="at === weeks.length - 1" @click="at++"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="m2 2 8 8-8 8" /></svg><span class="hidden">{{ t('booking.after') }}</span></button>
    </div>
    <div class="days">
      <label v-for="d in week" :key="d.date" class="pick"><input v-model="date" type="radio" name="date" :value="d.date" :disabled="!d.slots.length" /><span><small>{{ day(d.date, { weekday: 'short' }) }}</small><b>{{ +d.date.slice(8) }}</b><span class="hidden">{{ day(d.date, { month: 'long' }) }}</span><small v-if="!d.slots.length" class="hidden">{{ t('booking.none') }}</small></span></label>
    </div>
  </div>
</template>

<style scoped>
.turn { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.4rem; }
.turn p { font-weight: 500; }
.turn button { display: grid; place-items: center; width: 48px; height: 44px; border: 0; border-radius: 2px; background: var(--grey); }
.turn button:disabled { opacity: 0.35; cursor: default; }
svg { width: 10px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; }
.days b { font-size: 1.15rem; font-weight: inherit; }
.days { display: grid; grid-template-columns: repeat(auto-fit, minmax(2.75rem, 1fr)); gap: 4px; }
</style>
