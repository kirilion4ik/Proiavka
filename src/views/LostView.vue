<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { calm, locale, room, t } from '../app.js'

onMounted(() => { if (!calm) room.scene = 1 })
onBeforeUnmount(() => (room.scene = 0))
</script>

<template>
  <section class="page lost">
    <h1>{{ t('lost.title') }}</h1>
    <p class="lead">{{ t('lost.text') }}</p>
    <RouterLink class="btn" :to="{ name: 'home', params: { locale } }">{{ t('lost.home') }}</RouterLink>
  </section>
</template>

<style scoped>
.lost { display: grid; justify-items: start; align-content: center; gap: 1.4rem; min-height: 100svh; }
h1 { font-weight: 650; font-size: clamp(3rem, 11vw, 10rem); }
</style>
