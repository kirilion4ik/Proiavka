<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { calm, develop, gsap, t, viewer } from '../app.js'
import { alt } from '../photos.js'

const el = ref(null)
const img = ref(null)
const photo = computed(() => viewer.list[viewer.at])
const close = () => el.value.close()
const go = (n) => (viewer.at = (viewer.at + n + viewer.list.length) % viewer.list.length)

watch(() => viewer.at, async (at, old) => {
  if (at < 0) return
  await nextTick()
  if (!el.value.open) el.value.showModal()
  if (calm) return
  gsap.killTweensOf(img.value)
  gsap.set(img.value, { clearProps: 'all' })
  develop(img.value)
  if (old >= 0 || !viewer.from) return
  const [a, b] = [viewer.from, img.value.getBoundingClientRect()]
  gsap.from(img.value, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: a.width / b.width, duration: 0.9, ease: 'power4.out' })
})
</script>

<template>
  <dialog ref="el" :aria-label="t('viewer.title')" @close="viewer.at = -1" @keydown.left="go(-1)" @keydown.right="go(1)" @click.self="close">
    <template v-if="photo">
      <img ref="img" :key="photo.name" :src="`/photos/${photo.name}.webp`" :alt="alt(photo.name)" :style="{ '--r': photo.ratio }" />
      <p aria-live="polite">{{ t('viewer.by') }} <a :href="photo.url" target="_blank" rel="noopener">{{ photo.by }}</a>, Unsplash</p>
      <div class="acts">
        <button class="btn btn--quiet" type="button" @click="go(-1)">{{ t('viewer.prev') }}</button>
        <button class="btn btn--quiet" type="button" @click="go(1)">{{ t('viewer.next') }}</button>
        <button class="btn" type="button" autofocus @click="close">{{ t('viewer.close') }}</button>
      </div>
    </template>
  </dialog>
</template>

<style scoped>
dialog { width: 100vw; max-width: none; height: 100dvh; max-height: none; margin: 0; padding: var(--edge); border: 0; background: var(--white); color: var(--ink); overflow: hidden; }
dialog[open] { display: grid; grid-template-columns: 1fr auto; grid-template-rows: minmax(0, 1fr) auto; gap: 1.2rem 2rem; align-items: center; animation: paper 0.5s ease; }
dialog::backdrop { background: none; }
@keyframes paper { from { background: rgb(255 255 255 / 0); } }
img { grid-column: 1 / -1; justify-self: center; width: min(100%, calc((100dvh - 9rem) * var(--r))); max-height: 100%; aspect-ratio: var(--r); object-fit: contain; box-shadow: 0 0 0 1px #e2e2e2; }
.acts { display: flex; gap: 0.5rem; }
@media (max-width: 760px) {
  dialog[open] { grid-template-columns: minmax(0, 1fr); }
  .acts .btn { flex: 1; padding: 0.5rem; }
}
</style>
