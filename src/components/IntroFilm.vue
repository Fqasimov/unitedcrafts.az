<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const emit = defineEmits(['done'])
const video = ref(null)
const leaving = ref(false)
const base = import.meta.env.BASE_URL

let guard
function finish() {
  if (leaving.value) return
  leaving.value = true
  clearTimeout(guard)
  setTimeout(() => emit('done'), 360)
}

onMounted(() => {
  document.body.classList.add('is-locked')
  // autoplay refused, file missing, or a very slow network: never hold the page hostage
  guard = setTimeout(() => {
    if (!video.value || video.value.paused || video.value.readyState < 2) finish()
  }, 1400)
  video.value?.play?.().catch(finish)
})
onBeforeUnmount(() => {
  clearTimeout(guard)
  document.body.classList.remove('is-locked')
})
</script>

<template>
  <div class="intro" :class="{ 'is-leaving': leaving }" @click="finish">
    <video
      ref="video"
      class="intro__film"
      muted
      playsinline
      autoplay
      preload="auto"
      :poster="`${base}intro/poster.png`"
      aria-hidden="true"
      @ended="finish"
      @error="finish"
    >
      <source :src="`${base}intro/intro.mp4`" type="video/mp4" />
      <source :src="`${base}intro/intro.webm`" type="video/webm" />
    </video>
    <button class="intro__skip" @click.stop="finish">Keç</button>
  </div>
</template>

<style scoped>
.intro {
  position: fixed;
  inset: 0;
  z-index: 500;
  display: grid;
  place-items: center;
  background: var(--paper);
  cursor: pointer;
  transition:
    opacity 340ms var(--ease-out),
    visibility 0s linear 340ms;
}
.intro.is-leaving {
  opacity: 0;
  visibility: hidden;
}
.intro__film {
  width: min(78vmin, 560px);
  aspect-ratio: 1;
  object-fit: contain;
}
.intro__skip {
  position: absolute;
  right: var(--gutter);
  bottom: var(--s6);
  padding: 8px 14px;
  border-radius: 4px;
  font-size: 0.875rem;
  color: var(--ink-2);
  opacity: 0;
  animation: skip-in 300ms ease 700ms forwards;
  transition: background-color var(--t-ui) ease;
}
@keyframes skip-in {
  to {
    opacity: 1;
  }
}
@media (hover: hover) and (pointer: fine) {
  .intro__skip:hover {
    background: var(--surface-sunk);
  }
}
</style>
