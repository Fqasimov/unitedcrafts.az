import { site } from '../content/index.js'
import { track, EVENTS } from './analytics.js'

/* The prefilled message carries the concept's name and its link, so the
   studio knows what the person was looking at (brief §4, §7). */
export function whatsappHref({ title, path } = {}) {
  const text = title
    ? `Salam! "${title}" ilə maraqlanıram: ${site.url}${path ?? ''}`
    : 'Salam! Korporativ hədiyyə barədə təklif almaq istəyirəm.'
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`
}

export const onWhatsApp = (source) => () => track(EVENTS.whatsapp, { source })

export const telHref = () => `tel:+${site.phone.replace(/\D/g, '')}`
export const mailHref = () => `mailto:${site.email}`
