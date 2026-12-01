// Static page metadata lives in settings/seo.json so the team can edit
// titles and descriptions in the CMS. The prerender script reads the same
// file directly; concept and project pages use their own JSON.
import seo from '../content/settings/seo.json'

export const pages = seo
