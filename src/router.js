import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { nextTick } from 'vue'
import { pages } from './lib/pages.js'
import { applySeo } from './lib/seo.js'
import { conceptBySlug, projectBySlug, clientName } from './content/index.js'

const Home = () => import('./views/HomeView.vue')

const routes = [
  { path: pages.home.path, name: 'home', component: Home, meta: { page: 'home' } },
  {
    path: pages.catalogue.path,
    name: 'catalogue',
    component: () => import('./views/CatalogueView.vue'),
    meta: { page: 'catalogue' }
  },
  {
    path: '/kataloq/:slug',
    name: 'concept',
    component: () => import('./views/ConceptView.vue'),
    meta: {
      seo: (r) => {
        const c = conceptBySlug(r.params.slug)
        return c && { title: c.title, description: c.summary, image: c.cover }
      }
    }
  },
  {
    path: pages.projects.path,
    name: 'projects',
    component: () => import('./views/ProjectsView.vue'),
    meta: { page: 'projects' }
  },
  {
    path: '/layiheler/:slug',
    name: 'project',
    component: () => import('./views/ProjectView.vue'),
    meta: {
      seo: (r) => {
        const p = projectBySlug(r.params.slug)
        return p && { title: `${clientName(p)} — ${p.title}`, description: p.purpose, image: p.cover }
      }
    }
  },
  {
    path: pages.customization.path,
    name: 'customization',
    component: () => import('./views/CustomizationView.vue'),
    meta: { page: 'customization' }
  },
  {
    path: pages.about.path,
    name: 'about',
    component: () => import('./views/AboutView.vue'),
    meta: { page: 'about' }
  },
  {
    path: pages.contact.path,
    name: 'contact',
    component: () => import('./views/ContactView.vue'),
    meta: { page: 'contact' }
  },
  {
    path: pages.privacy.path,
    name: 'privacy',
    component: () => import('./views/PrivacyView.vue'),
    meta: { page: 'privacy' }
  },
  {
    path: '/:rest(.*)*',
    name: 'missing',
    component: () => import('./views/NotFoundView.vue'),
    meta: { seo: () => ({ title: 'Səhifə tapılmadı', description: '' }) }
  }
]

export const router = createRouter({
  // real URLs in production (prerendered, crawlable); hash URLs for a
  // portable preview build that may be served from any sub-path
  history: import.meta.env.VITE_HASH_ROUTER
    ? createWebHashHistory()
    : createWebHistory(import.meta.env.BASE_URL),
  routes,
  // back/forward restores position; forward navigation is handled below so it
  // lands inside the view transition rather than after it
  scrollBehavior: (to, from, saved) => saved || false
})

/* Wrap each navigation in a view transition. The callback resolves only
   once the new route has rendered, so the browser snapshots the real
   destination — including any element sharing a view-transition-name. */
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
let finishRender = null
let popstate = false
window.addEventListener('popstate', () => (popstate = true))

router.beforeResolve((to, from) => {
  if (!document.startViewTransition || from.matched.length === 0 || reduced()) return
  if (to.path === from.path) return
  return new Promise((resolve) => {
    document.startViewTransition(
      () =>
        new Promise((done) => {
          finishRender = done
          resolve()
        })
    )
  })
})

router.afterEach(async (to, from) => {
  const meta = to.meta.page ? pages[to.meta.page] : to.meta.seo?.(to)
  if (meta) applySeo({ ...meta, path: to.path })

  await nextTick()
  if (!popstate) {
    const target = to.hash && document.getElementById(decodeURIComponent(to.hash.slice(1)))
    if (target) target.scrollIntoView({ behavior: to.path === from.path ? 'smooth' : 'auto' })
    else if (to.path !== from.path) window.scrollTo(0, 0)
  }
  popstate = false
  finishRender?.()
  finishRender = null
})

/* Give the element being tapped the name the destination hero carries.
   Only that one element gets it, so names stay unique on the page. */
export function morphFrom(el, name) {
  if (el && document.startViewTransition) el.style.viewTransitionName = name
}
