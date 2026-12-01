<script setup>
import { computed, onMounted, ref } from 'vue'
import Img from '../components/Img.vue'
import ProjectArc from '../components/ProjectArc.vue'
import ConceptCard from '../components/ConceptCard.vue'
import ProcessSteps from '../components/ProcessSteps.vue'
import LeadForm from '../components/LeadForm.vue'
import { home, projects, concepts, clientName, projectBySlug, conceptBySlug } from '../content/index.js'
import { whatsappHref, onWhatsApp } from '../lib/contact.js'
import { watchReveal } from '../lib/reveal.js'

const root = ref(null)
onMounted(() => watchReveal(root.value))

const featured = computed(() => home.featured_projects.map(projectBySlug).filter(Boolean))
const seasonal = computed(() => home.seasonal.concepts.map(conceptBySlug).filter(Boolean))
const clients = computed(() =>
  projects.filter((p) => p.consent && p.slug !== 'atelye-taxta').map(clientName)
)

const options = [
  { to: '/ferdilesdirme#konstruksiya', t: 'Qutu konstruksiyası', d: 'Sürgülü, ikiqanadlı, qapaqlı, çəkmə çekmecəli.', src: '/uploads/azparking-closed.jpg' },
  { to: '/ferdilesdirme#material', t: 'Material və səth', d: 'Tekstur kağız, kətan, ağac, metal tutacaq.', src: '/uploads/wood-tray-open.jpg' },
  { to: '/ferdilesdirme#loqo', t: 'Loqo tətbiqi', d: 'Folqa ştamp, qabartma, lazer həkki.', src: '/uploads/azintelecom-detail.jpg' },
  { to: '/ferdilesdirme#kart', t: 'Təbrik kartı', d: 'Brendin dilində yazılmış, qutuya uyğun kəsilmiş.', src: '/uploads/meqa-frame.jpg' }
]
</script>

<template>
  <div ref="root">
    <!-- hero: the brief's headline, both actions, and a real product photo -->
    <section class="hero shell">
      <div class="hero__text">
        <h1 class="t-display">{{ home.hero_title }}</h1>
        <p class="t-lead">{{ home.hero_text }}</p>
        <div class="hero__acts">
          <RouterLink to="/elaqe" class="btn">
            Təklif al
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" /></svg>
          </RouterLink>
          <RouterLink to="/layiheler" class="btn btn--ghost">Layihələrə bax</RouterLink>
        </div>
        <p class="hero__clients t-meta">
          Hazırladığımız hədiyyələr: {{ clients.join(', ') }}.
        </p>
      </div>

      <figure class="hero__photo">
        <Img
          :src="home.hero_image"
          alt="azParking üçün iki mərtəbəli sürgülü hədiyyə dəsti, açıq görünüş"
          ratio="3/2"
          position="50% 50%"
          sizes="(max-width: 900px) 100vw, 50vw"
          eager
        />
        <figcaption class="t-meta">azParking üçün sürgülü dəst. Real çəkiliş.</figcaption>
      </figure>
    </section>

    <!-- selected real projects: the arc -->
    <section class="section">
      <div class="shell split">
        <p class="split__label">Seçilmiş layihələr</p>
        <div class="split__body">
          <h2 class="t-h2" data-reveal>Hər qutu öz hekayəsini danışır</h2>
        </div>
      </div>
      <div class="shell arc-wrap">
        <ProjectArc :projects="featured" />
        <div class="arc-links">
          <RouterLink to="/layiheler" class="link">Bütün layihələr</RouterLink>
          <RouterLink to="/kataloq" class="link">Hədiyyə kataloqu</RouterLink>
        </div>
      </div>
    </section>

    <!-- seasonal collection, chosen in the CMS -->
    <section class="section season">
      <div class="shell split">
        <p class="split__label">Mövsümi kolleksiya</p>
        <div class="split__body season__head">
          <h2 class="t-h2" data-reveal>{{ home.seasonal.title }}</h2>
          <p class="t-body" data-reveal style="--d: 60ms">{{ home.seasonal.text }}</p>
        </div>
      </div>
      <div class="shell season__grid">
        <ConceptCard
          v-for="(c, i) in seasonal"
          :key="c.slug"
          :concept="c"
          data-reveal
          :style="{ '--d': `${i * 50}ms` }"
          sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 23vw"
        />
      </div>
      <div class="shell season__more">
        <RouterLink :to="{ path: '/kataloq', query: { fursat: 'yeni-il' } }" class="btn btn--ghost">
          Bütün Yeni il konseptləri
        </RouterLink>
      </div>
    </section>

    <!-- what can be customised -->
    <section class="section rule-top">
      <div class="shell split">
        <p class="split__label">Fərdiləşdirmə</p>
        <div class="split__body">
          <h2 class="t-h2" data-reveal>Qutudan karta qədər hər detal brendinizə görə</h2>
        </div>
      </div>
      <div class="shell opts">
        <RouterLink v-for="(o, i) in options" :key="o.t" :to="o.to" class="opt" data-reveal :style="{ '--d': `${i * 50}ms` }">
          <span class="opt__img"><Img :src="o.src" :alt="o.t" ratio="1/1" sizes="(max-width: 640px) 46vw, 22vw" /></span>
          <span class="opt__t">{{ o.t }}</span>
          <span class="opt__d">{{ o.d }}</span>
        </RouterLink>
      </div>
    </section>

    <!-- process -->
    <section class="section rule-top">
      <div class="shell split">
        <p class="split__label">İş prosesi</p>
        <div class="split__body">
          <h2 class="t-h2" data-reveal>Sorğudan təhvilə beş addım</h2>
        </div>
      </div>
      <div class="shell proc">
        <ProcessSteps />
      </div>
    </section>

    <!-- quote form -->
    <section id="teklif" class="section offer">
      <div class="shell split">
        <div class="split__label offer__aside">
          <p>Təklif al</p>
          <div class="offer__contact">
            <p class="t-meta">Formasız yazmaq istəsəniz:</p>
            <a class="btn btn--wa" :href="whatsappHref()" target="_blank" rel="noopener" @click="onWhatsApp('home')()">WhatsApp</a>
          </div>
        </div>
        <div class="split__body">
          <h2 class="t-h2" data-reveal>Hədiyyəni birlikdə quraq</h2>
          <p class="t-body offer__lede" data-reveal style="--d: 60ms">
            Qiymət sifariş sayına, tərkibə, qablaşdırmaya və brendləşdirməyə görə
            formalaşır. Bilmədiyiniz sahələri boş saxlayın — qalanını birlikdə dəqiqləşdirərik.
          </p>
          <LeadForm id-prefix="home" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--s5);
  align-items: end;
  padding-block: clamp(32px, 6vw, 88px) var(--section);
}
.hero__text {
  grid-column: 1 / 7;
  display: grid;
  gap: var(--s5);
  padding-bottom: var(--s5);
}
.hero__text .t-display {
  max-width: 13ch;
}
.hero__acts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3);
  margin-top: var(--s2);
}
.hero__clients {
  max-width: 54ch;
  margin-top: var(--s4);
}
.hero__photo {
  grid-column: 7 / -1;
  margin: 0;
  display: grid;
  gap: var(--s3);
}
.hero__photo :deep(.img) {
  border-radius: 2px;
}

.arc-wrap {
  margin-top: var(--s8);
}
.arc-links {
  display: flex;
  justify-content: center;
  gap: var(--s6);
  margin-top: var(--s5);
}

.season {
  background: var(--surface);
}
.season__head {
  display: grid;
  gap: var(--s4);
}
.season__grid {
  margin-top: var(--s8);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--s7) var(--s5);
}
.season__more {
  margin-top: var(--s7);
}

.opts {
  margin-top: var(--s8);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--s5);
}
.opt {
  display: grid;
  align-content: start;
  gap: var(--s2);
}
.opt__img {
  display: block;
  overflow: hidden;
  border-radius: 2px;
  margin-bottom: var(--s2);
}
.opt__img :deep(img) {
  transition:
    opacity 300ms var(--ease-out),
    transform 600ms var(--ease-out);
}
.opt__t {
  font-weight: 500;
  font-size: 1.0625rem;
}
.opt__d {
  color: var(--ink-2);
  font-size: 0.9375rem;
  line-height: 1.5;
}
@media (hover: hover) and (pointer: fine) {
  .opt:hover .opt__img :deep(img) {
    transform: scale(1.035);
  }
  .opt:hover .opt__t {
    text-decoration: underline;
    text-underline-offset: 0.2em;
    text-decoration-thickness: 1px;
  }
}

.proc {
  margin-top: var(--s8);
}

.offer {
  background: var(--surface);
}
.offer__aside {
  display: grid;
  align-content: start;
  gap: var(--s6);
}
.offer__contact {
  display: grid;
  justify-items: start;
  gap: var(--s3);
}
.offer__lede {
  margin: var(--s4) 0 var(--s7);
}

@media (max-width: 1100px) {
  .season__grid,
  .opts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .hero {
    padding-top: var(--s5);
    row-gap: var(--s7);
  }
  .hero__text,
  .hero__photo {
    grid-column: 1 / -1;
  }
  .offer__contact {
    display: none;
  }
}
@media (max-width: 560px) {
  .season__grid {
    grid-template-columns: 1fr;
  }
}
</style>
