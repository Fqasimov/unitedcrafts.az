<script setup>
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import Img from '../components/Img.vue'
import Lightbox from '../components/Lightbox.vue'
import ConceptCard from '../components/ConceptCard.vue'
import NotFoundView from './NotFoundView.vue'
import { concepts, conceptBySlug, occasionLabel, productLabel, projects } from '../content/index.js'
import { whatsappHref, onWhatsApp } from '../lib/contact.js'
import { watchReveal } from '../lib/reveal.js'

const route = useRoute()
const c = computed(() => conceptBySlug(route.params.slug))
const shot = ref(-1)
const root = ref(null)

const PENDING = 'Təsdiqləndikdə dəqiqləşir'
const specs = computed(() => [
  ['Qutu ölçüsü', c.value.specs?.size],
  ['Minimum sifariş', c.value.specs?.min_order],
  ['Hazırlanma müddəti', c.value.specs?.lead_time]
])

const related = computed(() =>
  concepts
    .filter((x) => x.slug !== c.value.slug && x.occasions.some((o) => c.value.occasions.includes(o)))
    .slice(0, 3)
)
const fromProject = computed(() => projects.find((p) => p.related_concept === c.value?.slug))

onMounted(() => watchReveal(root.value))
watch(
  () => route.params.slug,
  async () => {
    shot.value = -1
    await nextTick()
    watchReveal(root.value)
  }
)
</script>

<template>
  <NotFoundView v-if="!c" />
  <div v-else ref="root" :key="c.slug">
    <nav class="crumbs shell t-meta" aria-label="Yol">
      <RouterLink to="/kataloq" class="link">Kataloq</RouterLink>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{{ c.title }}</span>
    </nav>

    <article class="concept shell">
      <div class="concept__head">
        <h1 class="t-h2">{{ c.title }}</h1>
        <p class="t-lead concept__sum">{{ c.summary }}</p>
      </div>

      <div class="concept__media">
        <button class="concept__main" :style="{ viewTransitionName: `concept-${c.slug}` }" @click="shot = 0">
          <Img :src="c.cover" :alt="c.gallery[0]?.alt || c.title" sizes="(max-width: 900px) 100vw, 56vw" eager />
          <span v-if="c.gallery[0]?.render" class="badge">Konsept vizualı</span>
          <span class="zoom" aria-hidden="true">Böyüt</span>
          <span class="sr-only">Şəkli böyüt</span>
        </button>

        <ul v-if="c.gallery.length > 1" class="thumbs">
          <li v-for="(g, i) in c.gallery.slice(1)" :key="g.src">
            <button @click="shot = i + 1">
              <Img :src="g.src" :alt="g.alt" sizes="(max-width: 900px) 92vw, 56vw" />
              <span v-if="g.render" class="badge">Konsept vizualı</span>
            </button>
          </li>
        </ul>
      </div>

      <div class="concept__info">
        <div class="sticky">
          <p class="t-body">{{ c.description }}</p>

          <ul class="tag-list concept__tags" aria-label="Kateqoriyalar">
            <li v-for="o in c.occasions" :key="o">{{ occasionLabel(o) }}</li>
            <li v-for="p in c.products" :key="p">{{ productLabel(p) }}</li>
          </ul>

          <div class="block">
            <h2 class="block__h">Tərkibə daxildir</h2>
            <ul class="ticks">
              <li v-for="x in c.includes" :key="x">{{ x }}</li>
            </ul>
          </div>

          <div class="block">
            <h2 class="block__h">Fərdiləşdirmə seçimləri</h2>
            <ul class="ticks ticks--plain">
              <li v-for="x in c.customization" :key="x">{{ x }}</li>
            </ul>
          </div>

          <dl class="specs block">
            <div v-for="[k, v] in specs" :key="k">
              <dt>{{ k }}</dt>
              <dd :class="{ 'is-pending': !v }">{{ v || PENDING }}</dd>
            </div>
          </dl>

          <div class="acts">
            <RouterLink :to="{ path: '/elaqe', query: { konsept: c.slug } }" class="btn">
              Bu konsept üzrə təklif al
            </RouterLink>
            <a
              class="btn btn--ghost"
              :href="whatsappHref({ title: c.title, path: route.path })"
              target="_blank"
              rel="noopener"
              @click="onWhatsApp(`concept:${c.slug}`)()"
            >
              WhatsApp-da soruş
            </a>
          </div>

          <p v-if="fromProject" class="t-meta from">
            Bu konseptin real tətbiqi:
            <RouterLink :to="`/layiheler/${fromProject.slug}`" class="link">{{ fromProject.client }}</RouterLink>
          </p>
        </div>
      </div>
    </article>

    <section v-if="related.length" class="section rule-top related">
      <div class="shell">
        <h2 class="t-h3" data-reveal>Oxşar konseptlər</h2>
        <div class="related__grid">
          <ConceptCard v-for="r in related" :key="r.slug" :concept="r" data-reveal />
        </div>
      </div>
    </section>

    <Lightbox v-model:index="shot" :items="c.gallery" />

    <!-- phones: the request is one thumb away wherever you are on the page -->
    <div class="mbar">
      <RouterLink :to="{ path: '/elaqe', query: { konsept: c.slug } }" class="btn">Təklif al</RouterLink>
      <a
        class="btn btn--wa"
        :href="whatsappHref({ title: c.title, path: route.path })"
        target="_blank"
        rel="noopener"
        @click="onWhatsApp(`concept-bar:${c.slug}`)()"
      >WhatsApp</a>
    </div>
  </div>
</template>

<style scoped>
.crumbs {
  display: flex;
  gap: var(--s2);
  padding-block: var(--s5) var(--s6);
}
.crumbs [aria-current] {
  color: var(--ink-2);
}

.concept {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-template-rows: auto 1fr;
  column-gap: var(--s5);
  padding-bottom: var(--section);
}
.concept__head {
  grid-column: 9 / -1;
  grid-row: 1;
  display: grid;
  gap: var(--s4);
  padding-bottom: var(--s5);
}
.concept__media {
  grid-column: 1 / 8;
  grid-row: 1 / span 2;
  display: grid;
  gap: var(--s5);
  align-content: start;
}
.concept__main {
  position: relative;
  display: block;
  width: 100%;
  border-radius: 2px;
  overflow: hidden;
  cursor: zoom-in;
}
.zoom {
  position: absolute;
  right: var(--s4);
  bottom: var(--s4);
  padding: 6px 12px;
  border-radius: 4px;
  background: rgb(250 248 244 / 0.92);
  font-size: 0.875rem;
  opacity: 0;
  transform: translateY(4px);
  transition:
    opacity var(--t-ui) ease,
    transform var(--t-ui) var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .concept__main:hover .zoom {
    opacity: 1;
    transform: none;
  }
}
.badge {
  position: absolute;
  left: var(--s4);
  top: var(--s4);
  padding: 4px 10px;
  border-radius: 3px;
  background: var(--ink);
  color: var(--paper);
  font-size: 0.8125rem;
}
.thumbs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--s5);
}
.thumbs button {
  position: relative;
  display: block;
  width: 100%;
  border-radius: 2px;
  overflow: hidden;
  cursor: zoom-in;
}

.concept__info {
  grid-column: 9 / -1;
  grid-row: 2;
}
.sticky {
  position: sticky;
  top: 96px;
  display: grid;
  gap: var(--s5);
}
.concept__sum {
  color: var(--ink);
}
.concept__tags {
  padding-bottom: var(--s5);
  border-bottom: 1px solid var(--rule);
}
.block {
  display: grid;
  gap: var(--s3);
}
.block__h {
  font-size: 1rem;
  font-weight: 500;
}
.ticks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
  color: var(--ink-2);
  font-size: 0.9375rem;
}
.ticks li {
  position: relative;
  padding-left: 22px;
}
.ticks li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.55em;
  width: 10px;
  height: 6px;
  border-left: 1.5px solid var(--green);
  border-bottom: 1.5px solid var(--green);
  transform: rotate(-45deg);
}
.ticks--plain li::before {
  width: 8px;
  height: 1.5px;
  border: 0;
  background: var(--ink-3);
  transform: none;
  top: 0.8em;
}
.specs.block {
  gap: 0;
  padding-top: var(--s2);
  font-size: 0.9375rem;
}
.acts {
  display: grid;
  gap: var(--s3);
  margin-top: var(--s2);
}
.from {
  margin-top: var(--s2);
}

.related__grid {
  margin-top: var(--s6);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--s5);
}

.mbar {
  display: none;
}

@media (max-width: 900px) {
  .mbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 90;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s2);
    padding: var(--s3) var(--gutter) calc(var(--s3) + env(safe-area-inset-bottom));
    background: var(--paper);
    box-shadow: 0 -1px 0 var(--rule);
  }
  /* keep the footer's last line clear of the bar */
  :global(body:has(.mbar) .ftr) {
    padding-bottom: 72px;
  }
  .concept__head,
  .concept__media,
  .concept__info {
    grid-column: 1 / -1;
    grid-row: auto;
  }
  .concept__info {
    margin-top: var(--s7);
  }
  .sticky {
    position: static;
  }
  .related__grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 560px) {
  .related__grid {
    grid-template-columns: 1fr;
  }
}
</style>
