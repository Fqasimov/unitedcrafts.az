<script setup>
import { computed, onMounted, ref } from 'vue'
import Img from '../components/Img.vue'
import ProcessSteps from '../components/ProcessSteps.vue'
import about from '../content/settings/about.json'
import { projects, clientName } from '../content/index.js'
import { watchReveal } from '../lib/reveal.js'

const root = ref(null)
onMounted(() => watchReveal(root.value))

const clients = computed(() => projects.filter((p) => p.consent && p.slug !== 'atelye-taxta'))
</script>

<template>
  <div ref="root">
    <header class="head shell">
      <div class="head__text">
        <h1 class="t-display">{{ about.title }}</h1>
        <p class="t-lead">{{ about.intro }}</p>
      </div>
      <figure class="head__photo">
        <Img src="/uploads/kapital-bags.jpg" alt="Atelyedə yığım: masada brendli çantalar, divarda The United Crafts loqosu" ratio="4/5" position="50% 40%" sizes="(max-width: 900px) 92vw, 40vw" eager />
        <figcaption class="t-meta">Atelye. Yığım günü.</figcaption>
      </figure>
    </header>

    <section class="section rule-top">
      <div class="shell split">
        <p class="split__label">Kimlərlə işləyirik</p>
        <div class="split__body">
          <ul class="aud">
            <li v-for="(a, i) in about.audience" :key="a" data-reveal :style="{ '--d': `${i * 40}ms` }">{{ a }}</li>
          </ul>
          <p class="t-body aud__note" data-reveal>
            Qiymət sorğu əsasında formalaşır: sifariş sayı, tərkib, qablaşdırma və
            brendləşdirmə nəzərə alınır.
          </p>
        </div>
      </div>
    </section>

    <section class="section rule-top">
      <div class="shell split">
        <p class="split__label">Komanda</p>
        <div class="split__body">
          <h2 class="t-h2" data-reveal>Bir masa ətrafında dörd peşə</h2>
          <div class="team">
            <article v-for="(m, i) in about.team" :key="m.role" class="member" data-reveal :style="{ '--d': `${i * 50}ms` }">
              <Img v-if="m.photo" :src="m.photo" :alt="m.name || m.role" ratio="4/5" sizes="(max-width: 760px) 46vw, 18vw" />
              <h3 class="member__role">{{ m.role }}</h3>
              <p v-if="m.name" class="member__name">{{ m.name }}</p>
              <p class="member__text">{{ m.text }}</p>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section class="section rule-top">
      <div class="shell split">
        <p class="split__label">İstehsal prosesi</p>
        <div class="split__body">
          <h2 class="t-h2" data-reveal>Sorğudan təhvilə</h2>
        </div>
      </div>
      <div class="shell steps-wrap">
        <ProcessSteps />
      </div>
    </section>

    <section class="section rule-top">
      <div class="shell split">
        <p class="split__label">Müştərilər</p>
        <div class="split__body">
          <ul class="clients">
            <li v-for="p in clients" :key="p.slug">
              <RouterLink :to="`/layiheler/${p.slug}`" class="link">{{ clientName(p) }}</RouterLink>
            </li>
          </ul>
          <RouterLink to="/elaqe" class="btn clients__cta">Təklif al</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--s5);
  align-items: end;
  padding-block: clamp(32px, 6vw, 88px) var(--section);
}
.head__text {
  grid-column: 1 / 7;
  display: grid;
  gap: var(--s5);
  padding-bottom: var(--s5);
}
.head__text .t-lead {
  max-width: 52ch;
}
.head__photo {
  grid-column: 8 / -1;
  margin: 0;
  display: grid;
  gap: var(--s3);
}
.aud {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
}
.aud li {
  padding: var(--s3) 0;
  border-bottom: 1px solid var(--rule);
  font-size: clamp(1.25rem, 1vw + 1rem, 1.625rem);
  letter-spacing: -0.02em;
  font-weight: 500;
}
.aud__note {
  margin-top: var(--s5);
}
.team {
  margin-top: var(--s7);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--s5);
}
.member {
  display: grid;
  align-content: start;
  gap: var(--s2);
  padding-top: var(--s4);
  border-top: 1px solid var(--rule-strong);
}
.member__role {
  font-size: 1.0625rem;
}
.member__name {
  color: var(--ink-2);
}
.member__text {
  font-size: 0.9375rem;
  color: var(--ink-2);
  line-height: 1.55;
}
.steps-wrap {
  margin-top: var(--s8);
}
.clients {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--s3) var(--s6);
  font-size: clamp(1.25rem, 1vw + 1rem, 1.625rem);
  letter-spacing: -0.02em;
}
.clients__cta {
  margin-top: var(--s7);
}
@media (max-width: 900px) {
  .head__text,
  .head__photo {
    grid-column: 1 / -1;
  }
  .head__photo {
    margin-top: var(--s7);
  }
  .team {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
