<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import LogoMark from './LogoMark.vue'
import { site } from '../content/index.js'
import { whatsappHref, onWhatsApp, telHref } from '../lib/contact.js'

const nav = [
  { to: '/kataloq', label: 'Kataloq' },
  { to: '/layiheler', label: 'Layihələr' },
  { to: '/ferdilesdirme', label: 'Fərdiləşdirmə' },
  { to: '/haqqimizda', label: 'Haqqımızda' },
  { to: '/elaqe', label: 'Əlaqə' }
]

const route = useRoute()
const open = ref(false)
const scrolled = ref(false)

const onScroll = () => (scrolled.value = window.scrollY > 8)
const onKey = (e) => e.key === 'Escape' && (open.value = false)

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})

watch(() => route.fullPath, () => (open.value = false))
watch(open, (v) => document.body.classList.toggle('is-locked', v))

const isActive = (to) => route.path === to || route.path.startsWith(to + '/')
</script>

<template>
  <header class="hdr" :class="{ 'is-scrolled': scrolled, 'is-open': open }">
    <div class="hdr__bar shell">
      <RouterLink to="/" class="hdr__brand" aria-label="The United Crafts — ana səhifə">
        <LogoMark :size="30" />
        <span>the united crafts</span>
      </RouterLink>

      <nav class="hdr__nav" aria-label="Əsas menyu">
        <RouterLink
          v-for="l in nav"
          :key="l.to"
          :to="l.to"
          :class="{ 'is-active': isActive(l.to) }"
          :aria-current="isActive(l.to) ? 'page' : undefined"
        >
          {{ l.label }}
        </RouterLink>
      </nav>

      <RouterLink to="/elaqe" class="btn hdr__cta">Təklif al</RouterLink>

      <button
        class="hdr__menu"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        @click="open = !open"
      >
        <span>{{ open ? 'Bağla' : 'Menyu' }}</span>
      </button>
    </div>

    <div id="mobile-menu" class="sheet" :inert="!open">
      <nav class="sheet__nav shell" aria-label="Mobil menyu">
        <RouterLink
          v-for="(l, i) in nav"
          :key="l.to"
          :to="l.to"
          :style="{ '--i': i }"
          :aria-current="isActive(l.to) ? 'page' : undefined"
        >
          {{ l.label }}
        </RouterLink>
      </nav>
      <div class="sheet__foot shell">
        <RouterLink to="/elaqe" class="btn">Təklif al</RouterLink>
        <a class="btn btn--ghost" :href="whatsappHref()" target="_blank" rel="noopener" @click="onWhatsApp('menu')()">WhatsApp</a>
        <a class="t-meta" :href="telHref()">{{ site.phone }}</a>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hdr {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--paper);
  transition: box-shadow var(--t-ui) ease;
}
.hdr.is-scrolled {
  box-shadow: 0 1px 0 var(--rule);
}
.hdr__bar {
  display: flex;
  align-items: center;
  gap: var(--s6);
  height: 72px;
}
.hdr__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--green);
  margin-right: auto;
}
.hdr__brand span {
  color: var(--ink);
  font-size: 1.0625rem;
  letter-spacing: -0.01em;
}

.hdr__nav {
  display: flex;
  gap: var(--s1);
}
.hdr__nav a {
  position: relative;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 0.9375rem;
  color: var(--ink-2);
  transition:
    color var(--t-ui) ease,
    background-color var(--t-ui) ease;
}
.hdr__nav a.is-active {
  color: var(--ink);
}
.hdr__nav a.is-active::after {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 2px;
  height: 1.5px;
  background: var(--green);
}
@media (hover: hover) and (pointer: fine) {
  .hdr__nav a:hover {
    color: var(--ink);
    background: var(--surface-sunk);
  }
}
.hdr__cta {
  min-height: 40px;
  padding: 0 18px;
}

.hdr__menu {
  display: none;
  min-height: 40px;
  padding: 0 16px;
  border-radius: 4px;
  box-shadow: inset 0 0 0 1px var(--rule-strong);
  font-size: 0.9375rem;
  font-weight: 500;
}

/* mobile sheet: slides down under the bar with the drawer curve */
.sheet {
  position: fixed;
  inset: 72px 0 0;
  display: none;
  flex-direction: column;
  justify-content: space-between;
  background: var(--paper);
  padding: var(--s6) 0 var(--s7);
  visibility: hidden;
  opacity: 0;
  transform: translateY(-8px);
  transition:
    opacity var(--t-overlay) var(--ease-drawer),
    transform var(--t-overlay) var(--ease-drawer),
    visibility 0s linear var(--t-overlay);
}
.is-open .sheet {
  visibility: visible;
  opacity: 1;
  transform: none;
  transition-delay: 0s;
}
.sheet__nav {
  display: grid;
}
.sheet__nav a {
  padding: 14px 0;
  border-bottom: 1px solid var(--rule);
  font-size: 1.75rem;
  letter-spacing: -0.025em;
  font-weight: 500;
  opacity: 0;
  transform: translateY(6px);
  transition:
    opacity var(--t-overlay) var(--ease-out),
    transform var(--t-overlay) var(--ease-out);
}
.is-open .sheet__nav a {
  opacity: 1;
  transform: none;
  transition-delay: calc(60ms + var(--i) * 35ms);
}
.sheet__nav a[aria-current='page'] {
  color: var(--green);
}
.sheet__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s3) var(--s4);
}

@media (max-width: 960px) {
  .hdr__nav,
  .hdr__cta {
    display: none;
  }
  .hdr__menu {
    display: inline-flex;
    align-items: center;
  }
  .sheet {
    display: flex;
  }
  .is-open {
    box-shadow: 0 1px 0 var(--rule);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sheet,
  .sheet__nav a {
    transform: none !important;
  }
}
</style>
