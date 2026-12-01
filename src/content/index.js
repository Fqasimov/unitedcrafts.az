// Every concept and project is its own JSON file so the CMS can add one
// without touching code. Adding a locale later means a sibling folder per
// language; nothing here assumes Azerbaijani beyond the file contents.
import site from './settings/site.json'
import filters from './settings/filters.json'
import home from './settings/home.json'

const load = (mods) =>
  Object.values(mods)
    .map((m) => m.default ?? m)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

export const concepts = load(import.meta.glob('./concepts/*.json', { eager: true }))
export const projects = load(import.meta.glob('./projects/*.json', { eager: true }))

export { site, filters, home }

export const conceptBySlug = (slug) => concepts.find((c) => c.slug === slug)
export const projectBySlug = (slug) => projects.find((p) => p.slug === slug)

/* a client's name and logo appear only with their consent to publish */
export const clientName = (p) => (p.consent ? p.client : p.sector)

const label = (list, id) => list.find((o) => o.id === id)?.label ?? id
export const occasionLabel = (id) => label(filters.occasions, id)
export const productLabel = (id) => label(filters.products, id)
