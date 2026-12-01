<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LeadForm from '../components/LeadForm.vue'
import { site, conceptBySlug, projectBySlug, clientName } from '../content/index.js'
import { whatsappHref, onWhatsApp, telHref, mailHref } from '../lib/contact.js'

const route = useRoute()
const router = useRouter()

/* whatever page sent the visitor here travels with the request */
const subject = computed(() => {
  const { konsept, layihe, maket } = route.query
  if (konsept) {
    const c = conceptBySlug(konsept)
    if (c) return `Konsept: ${c.title}`
  }
  if (layihe) {
    const p = projectBySlug(layihe)
    if (p) return `Oxşar layihə: ${clientName(p)} — ${p.title}`
  }
  if (maket) return `3D maket — ${maket}`
  return ''
})

const waSubject = computed(() => {
  const c = route.query.konsept && conceptBySlug(route.query.konsept)
  return c ? { title: c.title, path: `/kataloq/${c.slug}` } : {}
})
</script>

<template>
  <div class="contact shell">
    <header class="head">
      <h1 class="t-display">Əlaqə və təklif al</h1>
      <p class="t-lead">
        Formanı doldurun — bir iş günü ərzində konsept və qiymətlə qayıdırıq. Tələsirsinizsə,
        WhatsApp-a yazın.
      </p>
    </header>

    <div class="layout">
      <section class="form-col" aria-label="Təklif sorğusu">
        <LeadForm :subject="subject" id-prefix="contact" @clear-subject="router.replace({ query: {} })" />
      </section>

      <aside class="side" aria-label="Birbaşa əlaqə">
        <a class="btn btn--wa side__wa" :href="whatsappHref(waSubject)" target="_blank" rel="noopener" @click="onWhatsApp('contact')()">
          WhatsApp-a yaz
        </a>
        <dl class="specs">
          <div><dt>Telefon</dt><dd><a :href="telHref()" class="link">{{ site.phone }}</a></dd></div>
          <div><dt>E-poçt</dt><dd><a :href="mailHref()" class="link">{{ site.email }}</a></dd></div>
          <div><dt>Ünvan</dt><dd>{{ site.address }}</dd></div>
          <div><dt>İş saatları</dt><dd>{{ site.hours }}</dd></div>
        </dl>
        <div class="side__social">
          <a v-for="s in site.socials" :key="s.url" :href="s.url" class="link" target="_blank" rel="noopener">{{ s.label }}</a>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.contact {
  padding-bottom: var(--section);
}
.head {
  display: grid;
  gap: var(--s5);
  padding-block: clamp(32px, 6vw, 88px) var(--s8);
}
.layout {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--s5);
  align-items: start;
}
.form-col {
  grid-column: 1 / 8;
}
.side {
  grid-column: 9 / -1;
  position: sticky;
  top: 96px;
  display: grid;
  gap: var(--s5);
  padding: var(--s5);
  border-radius: 4px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--rule);
}
.side__wa {
  width: 100%;
}
.side .specs {
  font-size: 0.9375rem;
}
.side__social {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s4);
  font-size: 0.9375rem;
}
@media (max-width: 900px) {
  .form-col,
  .side {
    grid-column: 1 / -1;
  }
  .side {
    position: static;
    margin-top: var(--s7);
  }
}
</style>
