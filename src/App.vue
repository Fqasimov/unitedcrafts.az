<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import IntroFilm from './components/IntroFilm.vue'

/* The opening film plays once per browser session and only on the home
   page — a deep link to a concept goes straight to that concept. Reduced
   motion skips it. The overlay is paper-coloured from the first frame, so
   deciding after the router resolves causes no flash. */
const showIntro = ref(false)
try {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  showIntro.value = !reduced && !sessionStorage.getItem('uc-intro')
} catch {
  showIntro.value = false
}

const router = useRouter()
router.isReady().then(() => {
  if (router.currentRoute.value.name !== 'home') showIntro.value = false
})

function skipToMain() {
  document.getElementById('main')?.focus()
}

function introDone() {
  showIntro.value = false
  try {
    sessionStorage.setItem('uc-intro', '1')
  } catch {}
}
</script>

<template>
  <a class="skip" href="#main" @click.prevent="skipToMain">Əsas məzmuna keç</a>
  <IntroFilm v-if="showIntro" @done="introDone" />
  <SiteHeader />
  <main id="main" tabindex="-1">
    <RouterView />
  </main>
  <SiteFooter />
</template>

<style>
.skip {
  position: absolute;
  left: var(--s4);
  top: -60px;
  z-index: 300;
  padding: 10px 16px;
  background: var(--ink);
  color: var(--paper);
  border-radius: 4px;
}
.skip:focus {
  top: var(--s4);
}
#main:focus {
  outline: none;
}
</style>
