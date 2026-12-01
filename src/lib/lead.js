// Where a quote request goes. Three modes, chosen at build time:
//
//  - endpoint  VITE_LEAD_ENDPOINT is set: multipart POST there (any form
//              backend — a serverless function, Formspree, the CMS's API).
//  - netlify   VITE_LEAD_MODE=netlify: Netlify Forms. Submissions land in the
//              Netlify panel with an email notification and spam filtering,
//              which covers brief §4 without running a server. The static
//              form it needs is in index.html.
//  - preview   neither: nothing is sent. The form says so plainly instead of
//              pretending a request went somewhere.
import { track, EVENTS } from './analytics.js'

const endpoint = import.meta.env.VITE_LEAD_ENDPOINT
export const LEAD_MODE = endpoint
  ? 'endpoint'
  : import.meta.env.VITE_LEAD_MODE === 'netlify'
    ? 'netlify'
    : 'preview'

export const FORM_NAME = 'teklif'

export async function submitLead(fields, file) {
  const data = new FormData()
  data.append('form-name', FORM_NAME)
  for (const [k, v] of Object.entries(fields)) data.append(k, v ?? '')
  if (file) data.append('fayl', file)

  if (LEAD_MODE === 'preview') {
    await new Promise((r) => setTimeout(r, 500))
  } else {
    const res = await fetch(LEAD_MODE === 'endpoint' ? endpoint : '/', {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' }
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
  }

  track(EVENTS.lead, { subject: fields.movzu || 'umumi' })
}
