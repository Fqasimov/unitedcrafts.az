<script setup>
import { onMounted, ref } from 'vue'
import Img from '../components/Img.vue'
import { projects, clientName } from '../content/index.js'
import { watchReveal } from '../lib/reveal.js'

const root = ref(null)
onMounted(() => watchReveal(root.value))
</script>

<template>
  <div ref="root">
    <header class="head shell">
      <h1 class="t-display">Layihələr</h1>
      <p class="t-lead">
        Real müştərilər üçün hazırladıqlarımız: hər layihədə məqsəd, tapdığımız həll və
        yekun məhsulun fotoları.
      </p>
    </header>

    <section class="shell list">
      <RouterLink
        v-for="(p, i) in projects"
        :key="p.slug"
        :to="`/layiheler/${p.slug}`"
        class="proj"
        data-reveal
        :style="{ '--d': `${(i % 2) * 60}ms` }"
      >
        <span class="proj__img" :style="{ viewTransitionName: `project-${p.slug}` }">
          <Img :src="p.cover" :alt="`${clientName(p)} — ${p.title}`" ratio="4/3" sizes="(max-width: 760px) 92vw, 46vw" />
        </span>
        <span class="proj__meta">
          <span class="proj__client">{{ clientName(p) }}</span>
          <span class="proj__title">{{ p.title }}</span>
          <span class="t-meta">{{ p.occasion }} · {{ p.sector }}</span>
        </span>
      </RouterLink>
    </section>

    <section class="section rule-top">
      <div class="shell cta">
        <h2 class="t-h2">Oxşar bir şey düşünürsünüz?</h2>
        <RouterLink to="/elaqe" class="btn">Təklif al</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: grid;
  gap: var(--s5);
  padding-block: clamp(32px, 6vw, 88px) var(--s8);
}
.list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s8) var(--s5);
  padding-bottom: var(--section);
}
/* offset the right column so the grid reads as a spread, not a table */
.proj:nth-child(even) {
  margin-top: var(--s9);
}
.proj {
  display: grid;
  gap: var(--s4);
  align-content: start;
}
.proj__img {
  display: block;
  overflow: hidden;
  border-radius: 2px;
}
.proj__img :deep(img) {
  transition:
    opacity 300ms var(--ease-out),
    transform 600ms var(--ease-out);
}
.proj__meta {
  display: grid;
  gap: 4px;
}
.proj__client {
  font-size: 0.9375rem;
  color: var(--ink-2);
}
.proj__title {
  font-size: 1.5rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.2;
}
@media (hover: hover) and (pointer: fine) {
  .proj:hover .proj__img :deep(img) {
    transform: scale(1.03);
  }
  .proj:hover .proj__title {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.18em;
  }
}
.cta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--s5);
  flex-wrap: wrap;
}
@media (max-width: 760px) {
  .list {
    grid-template-columns: 1fr;
    gap: var(--s7);
  }
  .proj:nth-child(even) {
    margin-top: 0;
  }
}
</style>
