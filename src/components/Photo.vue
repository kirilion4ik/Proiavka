<script setup>
import { alt } from '../photos.js'

// Fills the box it is put in.
defineProps({ name: { type: String, required: true }, sizes: { type: String, default: '50vw' }, at: { type: String, default: '50% 50%' }, eager: Boolean })
</script>

<template>
  <span class="photo">
    <img
      :src="`/photos/${name}.webp`" :srcset="`/photos/${name}-m.webp 600w, /photos/${name}.webp 1600w`" :sizes="sizes" :alt="alt(name) || ''"
      :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : null" decoding="async" :style="{ objectPosition: at }"
    />
  </span>
</template>

<style scoped>
.photo { display: block; overflow: hidden; background: #e8e8e8; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
</style>
