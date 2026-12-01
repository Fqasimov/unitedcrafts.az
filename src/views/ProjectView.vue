<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Img from '../components/Img.vue'
import Lightbox from '../components/Lightbox.vue'
import NotFoundView from './NotFoundView.vue'
import { projects, projectBySlug, conceptBySlug, clientName } from '../content/index.js'
import { watchReveal } from '../lib/reveal.js'

const route = useRoute()
const p = computed(() => projectBySlug(route.params.slug))
const concept = computed(() => p.value && conceptBySlug(p.value.related_concept))
const next = computed(() => {
  const i = projects.findIndex((x) => x.slug === p.value?.slug)
  return projects[(i + 1) % projects.length]
})
const shot = ref(-1)
const root = ref(null)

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
  <NotFoundView v-if="!p" />
  <div v-else ref="root" :key="p.slug">
    <nav class="crumbs shell t-meta" aria-label="Yol">
      <RouterLink to="/layiheler" class="link">Layihələr</RouterLink>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{{ clientName(p) }}</span>
    </nav>

    <header class="head shell">
      <div class="head__title">
        <p class="head__client">{{ clientName(p) }}</p>
        <h1 class="t-display">{{ p.title }}</h1>
      </div>
      <dl class="specs head__facts">
        <div><dt>Müştəri</dt><dd>{{ clientName(p) }}</dd></div>
        <div><dt>Sahə</dt><dd>{{ p.sector }}</dd></div>
        <div><dt>Fürsət</dt><dd>{{ p.occasion }}</dd></div>
      </dl>
    </header>

    <div class="shell">
      <button class="cover" :style="{ viewTransitionName: `project-${p.slug}` }" @click="shot = 0">
        <Img :src="p.cover" :alt="p.gallery[0]?.alt || p.title" ratio="3/2" sizes="(max-width: 900px) 92vw, 66vw" eager />
        <span class="sr-only">Şəkli böyüt</span>
      </button>
    </div>

    <section class="section">
      <div class="shell story">
        <div class="story__block" data-reveal>
          <h2 class="story__h">Məqsəd</h2>
          <p class="t-lead story__p">{{ p.purpose }}</p>
        </div>
        <div class="story__block" data-reveal style="--d: 60ms">
          <h2 class="story__h">Həll</h2>
          <p class="t-body story__p">{{ p.solution }}</p>
        </div>
      </div>
    </section>

    <section v-if="p.gallery.length > 1" class="shell gallery" aria-label="Foto qalereya">
      <button
        v-for="(g, i) in p.gallery.slice(1)"
        :key="g.src"
        class="gallery__item"
        :class="`is-${g.size || 'tall'}`"
        data-reveal
        @click="shot = i + 1"
      >
        <Img :src="g.src" :alt="g.alt" :sizes="g.size === 'wide' ? '(max-width: 560px) 92vw, 66vw' : '(max-width: 560px) 92vw, 46vw'" />
      </button>
    </section>

    <section class="section">
      <div class="shell close">
        <div class="close__main">
          <h2 class="t-h2">Oxşar layihə düşünürsünüz?</h2>
          <p class="t-body">
            Bu həlli sizin brendinizə, tirajınıza və büdcənizə uyğunlaşdıraq.
          </p>
          <div class="close__acts">
            <RouterLink :to="{ path: '/elaqe', query: { layihe: p.slug } }" class="btn">
              Oxşar layihə üçün təklif al
            </RouterLink>
            <RouterLink v-if="concept" :to="`/kataloq/${concept.slug}`" class="btn btn--ghost">
              Konsept: {{ concept.title }}
            </RouterLink>
          </div>
        </div>
        <RouterLink :to="`/layiheler/${next.slug}`" class="nextp">
          <span class="t-meta">Növbəti layihə</span>
          <span class="nextp__t">{{ clientName(next) }} — {{ next.title }}</span>
        </RouterLink>
      </div>
    </section>

    <Lightbox v-model:index="shot" :items="p.gallery" />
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
.head {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--s5);
  align-items: end;
  padding-bottom: var(--s7);
}
.head__title {
  grid-column: 1 / 9;
  display: grid;
  gap: var(--s3);
}
.head__client {
  color: var(--ink-2);
}
.head__facts {
  grid-column: 9 / -1;
  font-size: 0.9375rem;
}
/* the source photos are ~1000px wide: past roughly two-thirds of the shell
   they would be upscaled and go soft, so the cover stops at nine columns */
.cover {
  display: block;
  width: calc((100% - var(--s5) * 11) / 12 * 9 + var(--s5) * 8);
  border-radius: 2px;
  overflow: hidden;
  cursor: zoom-in;
}

.story {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--s5);
  row-gap: var(--s7);
}
.story__block {
  display: grid;
  grid-template-columns: subgrid;
  grid-column: 1 / -1;
}
.story__h {
  grid-column: 1 / 4;
  font-size: 1rem;
  font-weight: 500;
  color: var(--ink-3);
  padding-top: 0.25em;
}
.story__p {
  grid-column: 4 / 11;
  max-width: 62ch;
}

/* overall shots span the row; close details sit side by side */
.gallery {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: var(--s5);
}
.gallery__item {
  grid-column: span 6;
}
.gallery__item {
  display: block;
  width: 100%;
  border-radius: 2px;
  overflow: hidden;
  cursor: zoom-in;
}
.gallery__item.is-wide {
  grid-column: 1 / 10;
}

.close {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: end;
  gap: var(--s7);
  padding-top: var(--s7);
  border-top: 1px solid var(--rule);
}
.close__main {
  display: grid;
  gap: var(--s4);
}
.close__acts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
  margin-top: var(--s3);
}
.nextp {
  display: grid;
  gap: 4px;
  justify-items: end;
  text-align: right;
  max-width: 30ch;
}
.nextp__t {
  font-weight: 500;
  font-size: 1.0625rem;
}
@media (hover: hover) and (pointer: fine) {
  .nextp:hover .nextp__t {
    text-decoration: underline;
    text-underline-offset: 0.2em;
    text-decoration-thickness: 1px;
  }
}

@media (max-width: 900px) {
  .cover {
    width: 100%;
  }
  .head__title,
  .head__facts {
    grid-column: 1 / -1;
  }
  .head__facts {
    margin-top: var(--s5);
  }
  .story__h,
  .story__p {
    grid-column: 1 / -1;
  }
  .story__h {
    margin-bottom: var(--s2);
  }
  .close {
    grid-template-columns: 1fr;
  }
  .nextp {
    justify-items: start;
    text-align: left;
  }
}
@media (max-width: 560px) {
  .gallery__item,
  .gallery__item.is-wide {
    grid-column: 1 / -1;
  }
}
</style>
