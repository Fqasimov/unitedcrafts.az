// Per-route title, description and share image. The prerender step writes
// the same tags into each route's HTML so link previews work without JS;
// this keeps them right during client-side navigation.
import { site } from '../content/index.js'

const setMeta = (attr, key, value) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

export function applySeo({ title, description, image, path }) {
  const full = title ? `${title} — ${site.name}` : `${site.name} — korporativ hədiyyələr`
  document.title = full
  setMeta('name', 'description', description)
  setMeta('property', 'og:title', full)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:image', site.url + (image || site.share_image))
  setMeta('property', 'og:url', site.url + path)
  setMeta('name', 'twitter:card', 'summary_large_image')
  let canon = document.head.querySelector('link[rel="canonical"]')
  if (!canon) {
    canon = document.createElement('link')
    canon.rel = 'canonical'
    document.head.appendChild(canon)
  }
  canon.href = site.url + path
}
