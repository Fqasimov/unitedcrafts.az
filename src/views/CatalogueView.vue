<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ConceptCard from '../components/ConceptCard.vue'
import { concepts, filters, site } from '../content/index.js'
import { track, EVENTS } from '../lib/analytics.js'
import { watchReveal } from '../lib/reveal.js'

const route = useRoute()
const router = useRouter()
const root = ref(null)

const occasion = computed(() => route.query.fursat || '')
const product = computed(() => route.query.mehsul || '')

const list = computed(() =>
  concepts.filter(
    (c) =>
      (!occasion.value || c.occasions.includes(occasion.value)) &&
      (!product.value || c.products.includes(product.value))
  )
)

/* counts beside each chip, given the other group's current choice */
const countFor = (group, id) =>
  concepts.filter((c) =>
    group === 'fursat'
      ? c.occasions.includes(id) && (!product.value || c.products.includes(product.value))
      : c.products.includes(id) && (!occasion.value || c.occasions.includes(occasion.value))
  ).length

function pick(key, id) {
  const query = { ...route.query, [key]: id || undefined }
  if (route.query[key] === id) delete query[key]
  router.replace({ query })
}

const clear = () => router.replace({ query: {} })

onMounted(() => watchReveal(root.value))
watch(list, async () => {
  await nextTick()
  watchReveal(root.value)
})

const groups = [
  { key: 'fursat', label: 'Fürsət', items: filters.occasions },
  { key: 'mehsul', label: 'Məhsul', items: filters.products }
]
const selected = (key) => (key === 'fursat' ? occasion.value : product.value)
</script>

<template>
  <div ref="root">
    <header class="head shell">
      <h1 class="t-display">Hədiyyə kataloqu</h1>
      <p class="t-lead">
        Hər konsept başlanğıc nöqtəsidir: tərkib, qablaşdırma və brendləşdirmə sizin
        sifarişinizə görə dəyişir.
      </p>
      <a
        v-if="site.catalogue_pdf"
        :href="site.catalogue_pdf"
        class="btn btn--ghost"
        download
        @click="track(EVENTS.catalogue, { file: site.catalogue_pdf })"
      >
        PDF kataloqu yüklə
      </a>
    </header>

    <div class="filters shell" role="region" aria-label="Filtrlər">
      <div v-for="g in groups" :key="g.key" class="filters__row">
        <span class="filters__label">{{ g.label }}</span>
        <div class="filters__chips">
          <button
            class="fchip"
            :aria-pressed="!selected(g.key)"
            @click="pick(g.key, '')"
          >
            Hamısı
          </button>
          <button
            v-for="it in g.items"
            :key="it.id"
            class="fchip"
            :aria-pressed="selected(g.key) === it.id"
            :disabled="countFor(g.key, it.id) === 0 && selected(g.key) !== it.id"
            @click="pick(g.key, it.id)"
          >
            {{ it.label }}
            <span class="t-num">{{ countFor(g.key, it.id) }}</span>
          </button>
        </div>
      </div>
      <p class="filters__count t-meta" aria-live="polite">
        {{ list.length }} konsept
        <button v-if="occasion || product" class="link" @click="clear">Filtrləri sıfırla</button>
      </p>
    </div>

    <section class="shell results">
      <TransitionGroup v-if="list.length" tag="div" name="res" class="grid">
        <ConceptCard v-for="c in list" :key="c.slug" :concept="c" />
      </TransitionGroup>

      <div v-else class="empty">
        <h2 class="t-h3">Bu seçim üzrə hazır konsept hələ yoxdur</h2>
        <p class="t-body">
          Kataloqda olmayan hədiyyəni də sıfırdan hazırlayırıq. Nə axtardığınızı yazın,
          bir iş günündə konsept təklif edək.
        </p>
        <div class="empty__acts">
          <RouterLink to="/elaqe" class="btn">Təklif al</RouterLink>
          <button class="btn btn--ghost" @click="clear">Bütün konseptlər</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: grid;
  justify-items: start;
  gap: var(--s5);
  padding-block: clamp(32px, 6vw, 88px) var(--s8);
}

.filters {
  display: grid;
  gap: var(--s3);
  padding-bottom: var(--s5);
  border-bottom: 1px solid var(--rule);
}
.filters__row {
  display: grid;
  grid-template-columns: 96px 1fr;
  align-items: center;
  gap: var(--s4);
}
.filters__label {
  font-size: 0.9375rem;
  color: var(--ink-3);
}
.filters__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
}
.fchip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 4px;
  box-shadow: inset 0 0 0 1px var(--rule-strong);
  font-size: 0.9375rem;
  white-space: nowrap;
  transition:
    background-color var(--t-ui) ease,
    color var(--t-ui) ease,
    transform var(--t-press) var(--ease-out);
}
.fchip span {
  font-size: 0.8125rem;
  color: var(--ink-3);
}
.fchip[aria-pressed='true'] {
  background: var(--ink);
  color: var(--paper);
  box-shadow: none;
}
.fchip[aria-pressed='true'] span {
  color: var(--deep-2);
}
.fchip:disabled {
  opacity: 0.38;
  cursor: default;
}
.fchip:active:not(:disabled) {
  transform: scale(0.97);
}
@media (hover: hover) and (pointer: fine) {
  .fchip[aria-pressed='false']:not(:disabled):hover {
    background: var(--surface-sunk);
  }
}
.filters__count {
  display: flex;
  gap: var(--s4);
  margin-top: var(--s2);
}

.results {
  padding-block: var(--s7) var(--section);
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--s8) var(--s5);
}
.res-enter-active {
  transition:
    opacity 280ms var(--ease-out),
    transform 280ms var(--ease-out);
}
.res-leave-active {
  transition: opacity 160ms ease;
  position: absolute;
  visibility: hidden;
}
.res-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.res-leave-to {
  opacity: 0;
}
.res-move {
  transition: transform 320ms var(--ease-out);
}

.empty {
  display: grid;
  justify-items: start;
  gap: var(--s4);
  max-width: 58ch;
  padding: var(--s8) 0;
}
.empty__acts {
  display: flex;
  gap: var(--s3);
  margin-top: var(--s2);
}

@media (max-width: 1000px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
/* phones: each chip row scrolls sideways instead of stacking five deep */
@media (max-width: 640px) {
  .filters__row {
    grid-template-columns: 1fr;
    gap: var(--s2);
  }
  .filters__chips {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-inline: calc(var(--gutter) * -1);
    padding-inline: var(--gutter);
    scrollbar-width: none;
  }
  .filters__chips::-webkit-scrollbar {
    display: none;
  }
  .grid {
    grid-template-columns: 1fr;
    gap: var(--s7);
  }
}
</style>
