// The brief asks for three conversions to be measured separately:
// submitted quote requests, WhatsApp clicks and catalogue downloads.
// Events go to whichever tool is installed — GTM/GA4 via dataLayer, or
// Plausible — and are dropped silently when neither is present.
export const EVENTS = {
  lead: 'lead_submitted',
  whatsapp: 'whatsapp_click',
  catalogue: 'catalogue_download'
}

export function track(event, props = {}) {
  if (typeof window === 'undefined') return
  window.dataLayer?.push({ event, ...props })
  window.plausible?.(event, { props })
}
