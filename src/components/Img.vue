<script setup>
import { computed, ref } from 'vue'
import manifest from '../generated/images.json'

const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
  sizes: { type: String, default: '100vw' },
  eager: Boolean,
  /* crop to a ratio (e.g. "4/5"); omit to keep the photo's own shape */
  ratio: { type: String, default: '' },
  position: { type: String, default: '50% 50%' }
})

const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const meta = computed(() => manifest[props.src])
const loaded = ref(false)

const srcset = computed(() =>
  meta.value?.widths.map((w) => `${base}/img/${meta.value.base}-${w}.webp ${w}w`).join(', ')
)
const fallback = computed(() => base + props.src)
const aspect = computed(() => props.ratio || (meta.value ? `${meta.value.w}/${meta.value.h}` : 'auto'))
</script>

<template>
  <span
    class="img"
    :class="{ 'is-loaded': loaded }"
    :style="{ aspectRatio: aspect, backgroundImage: meta ? `url(${meta.lqip})` : 'none' }"
  >
    <img
      :src="fallback"
      :srcset="srcset"
      :sizes="sizes"
      :alt="alt"
      :width="meta?.w"
      :height="meta?.h"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
      :style="{ objectPosition: position }"
      @load="loaded = true"
    />
  </span>
</template>

<style scoped>
.img {
  position: relative;
  display: block;
  overflow: hidden;
  background-size: cover;
  background-position: center;
  background-color: var(--surface-sunk);
}
.img img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 300ms var(--ease-out);
}
.img.is-loaded img {
  opacity: 1;
}
</style>
