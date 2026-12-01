<script setup>
import LogoMark from './LogoMark.vue'
import { site } from '../content/index.js'
import { whatsappHref, onWhatsApp, telHref, mailHref } from '../lib/contact.js'

const year = new Date().getFullYear()
const pages = [
  { to: '/kataloq', label: 'Hədiyyə kataloqu' },
  { to: '/layiheler', label: 'Layihələr' },
  { to: '/ferdilesdirme', label: 'Fərdiləşdirmə' },
  { to: '/haqqimizda', label: 'Haqqımızda' },
  { to: '/elaqe', label: 'Əlaqə və təklif al' }
]
</script>

<template>
  <footer class="ftr">
    <div class="shell">
      <div class="ftr__top">
        <div class="ftr__brand">
          <LogoMark :size="40" ring />
          <p class="ftr__pitch">
            Korporativ hədiyyə konseptləri, fərdi qablaşdırma və istehsal — Bakıda bir atelyedə.
          </p>
          <RouterLink to="/elaqe" class="btn btn--light">
            Təklif al
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" /></svg>
          </RouterLink>
        </div>

        <nav class="ftr__col" aria-label="Səhifələr">
          <h2>Səhifələr</h2>
          <RouterLink v-for="p in pages" :key="p.to" :to="p.to">{{ p.label }}</RouterLink>
        </nav>

        <div class="ftr__col">
          <h2>Əlaqə</h2>
          <a :href="telHref()" class="t-num">{{ site.phone }}</a>
          <a :href="mailHref()">{{ site.email }}</a>
          <a :href="whatsappHref()" target="_blank" rel="noopener" @click="onWhatsApp('footer')()">WhatsApp</a>
          <span>{{ site.address }}</span>
          <span class="t-num">{{ site.hours }}</span>
        </div>

        <div class="ftr__col">
          <h2>Sosial şəbəkələr</h2>
          <a v-for="s in site.socials" :key="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.label }}</a>
        </div>
      </div>

      <div class="ftr__base">
        <span>© {{ year }} The United Crafts. 2017-ci ildən.</span>
        <RouterLink to="/mexfilik">Məxfilik siyasəti</RouterLink>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ftr {
  background: var(--deep);
  color: var(--paper);
  padding-top: var(--s9);
}
.ftr__top {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: var(--s7) var(--s6);
  padding-bottom: var(--s8);
}
.ftr__brand {
  display: grid;
  justify-items: start;
  gap: var(--s5);
  color: var(--green-ink);
}
.ftr__pitch {
  max-width: 32ch;
  color: var(--deep-2);
}
.ftr__col {
  display: grid;
  align-content: start;
  gap: 10px;
  font-size: 0.9375rem;
}
.ftr__col h2 {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--deep-2);
  margin-bottom: 6px;
}
.ftr__col a,
.ftr__col span {
  justify-self: start;
  color: var(--paper);
}
.ftr__col span {
  color: var(--deep-2);
}
.ftr__col a {
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 0.22em;
  transition: text-decoration-color var(--t-ui) ease;
}
@media (hover: hover) and (pointer: fine) {
  .ftr__col a:hover {
    text-decoration-color: currentColor;
  }
}
.ftr__base {
  display: flex;
  justify-content: space-between;
  gap: var(--s4);
  flex-wrap: wrap;
  padding: var(--s5) 0;
  border-top: 1px solid rgb(243 239 232 / 0.14);
  font-size: 0.875rem;
  color: var(--deep-2);
}
.ftr__base a {
  color: var(--deep-2);
}
@media (max-width: 960px) {
  .ftr__top {
    grid-template-columns: 1fr 1fr;
  }
  .ftr__brand {
    grid-column: 1 / -1;
  }
}
</style>
