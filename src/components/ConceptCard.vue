<script setup>
import Img from './Img.vue'
import { occasionLabel } from '../content/index.js'

defineProps({
  concept: { type: Object, required: true },
  sizes: { type: String, default: '(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 30vw' }
})
</script>

<template>
  <RouterLink :to="`/kataloq/${concept.slug}`" class="card">
    <span class="card__frame" :style="{ viewTransitionName: `concept-${concept.slug}` }">
      <Img :src="concept.cover" :alt="concept.title" ratio="4/5" :sizes="sizes" />
    </span>
    <span class="card__body">
      <span class="card__title">{{ concept.title }}</span>
      <span class="card__sum">{{ concept.summary }}</span>
      <span class="card__tags">{{ concept.occasions.map(occasionLabel).join(' · ') }}</span>
    </span>
  </RouterLink>
</template>

<style scoped>
.card {
  display: grid;
  gap: var(--s4);
  align-content: start;
}
.card__frame {
  display: block;
  overflow: hidden;
  border-radius: 2px;
}
.card__frame :deep(img) {
  transition:
    opacity 300ms var(--ease-out),
    transform 600ms var(--ease-out);
}
.card__body {
  display: grid;
  gap: 6px;
}
.card__title {
  font-size: 1.1875rem;
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.25;
}
.card__sum {
  color: var(--ink-2);
  font-size: 0.9375rem;
  line-height: 1.5;
}
.card__tags {
  font-size: 0.875rem;
  color: var(--ink-3);
}
@media (hover: hover) and (pointer: fine) {
  /* the card holds still; only the photo inside it moves */
  .card:hover .card__frame :deep(img) {
    transform: scale(1.035);
  }
  .card:hover .card__title {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
  }
}
</style>
