# unitedcrafts.az

Corporate-gift catalogue site for The United Crafts, built to the
*Sayt Texniki Tapşırıq*. Vue 3 + Vite, prerendered per route.

```bash
npm install
npm run dev      # http://localhost:5173 (generates responsive images first)
npm run build    # dist/ — every route prerendered, plus sitemap.xml and robots.txt
```

## Pages

| Route | Spec |
| --- | --- |
| `/` | hero, selected projects (the arc), seasonal collection, customization, process, quote form |
| `/kataloq` | concept cards, occasion + product filters (kept in the URL), PDF catalogue link |
| `/kataloq/:slug` | photo, gallery, *Tərkibə daxildir*, customization, specs, "Bu konsept üzrə təklif al", WhatsApp |
| `/layiheler`, `/layiheler/:slug` | client, purpose, solution, gallery, "Oxşar layihə üçün təklif al" |
| `/ferdilesdirme` | construction, material, logo, card, and a 3D builder marked *Konsept vizualı* |
| `/haqqimizda` | company, audience, team, production process, clients |
| `/elaqe` | quote form (§4 fields), WhatsApp, phone, e-mail |

## Content and the admin panel

All content is JSON in `src/content/` — one file per concept and per project,
plus `settings/` for home page, filters, SEO, about and contact details.
`public/admin/` is a Decap CMS panel over those files: the team signs in at
`/admin`, adds a concept or project with photos and a PDF, changes filters
or the seasonal collection, and saving commits to the repo and rebuilds.

Photos go in `public/uploads/`. `scripts/images.mjs` turns each into WebP at
480–1800px with a blur placeholder; `<Img>` serves the right width and lazy
loads anything below the fold.

A client's name shows only when the project's `consent` is true; otherwise
the sector is shown. Concept specs left empty read *Təsdiqləndikdə dəqiqləşir*.

## Quote requests

`src/lib/lead.js` sends the form one of three ways, chosen at build time:

- `VITE_LEAD_MODE=netlify` (set in `netlify.toml`) — Netlify Forms: stored in
  the panel, e-mail notification, spam filtering.
- `VITE_LEAD_ENDPOINT=https://…` — multipart POST to any form backend.
- neither — preview: nothing is sent, and the success screen says so.

Spam: honeypot field plus a minimum fill time. Analytics events
`lead_submitted`, `whatsapp_click` and `catalogue_download` go to GTM/GA4
(`dataLayer`) or Plausible, whichever is installed.

## Deploying (Netlify)

1. New site from this repo; `netlify.toml` sets the build.
2. Identity → enable, invite the team; Services → Git Gateway → enable.
3. Forms → Notifications → e-mail to the studio's address.
4. Domain: add `unitedcrafts.az`; HTTPS is automatic.

Other hosts work too: serve `dist/`, fall back to `index.html` for unknown
paths, and set `VITE_LEAD_ENDPOINT` for the form. The CMS then needs a
different Decap backend (GitHub OAuth).

## Opening film

`intro/` is a Remotion project. Edit `intro/src/Intro.tsx`, then
`cd intro && npm install && npm run render` writes `public/intro/`. It plays
once per session on the home page, can be skipped, and is skipped under
reduced motion.

## Design notes

One family (Onest, with latin-ext for ə ğ ş ı and Cyrillic for a later RU
version). Paper `#f3efe8`, forest-tinted ink, brand green as the only accent.
Motion follows emilkowalski/skills: `cubic-bezier(0.23,1,0.32,1)` for
arrivals, UI under 300ms, `scale(0.97)` on press, hover only on real
pointers. One authored moment per page (the arc fanning out, the card photo
morphing into the next page); everything else is quiet.

## Placeholders to replace

- `settings/site.json`: phone, WhatsApp number, Facebook/LinkedIn URLs, PDF.
- `settings/about.json`: team names and photos.
- Concept specs (size, minimum order, lead time) once confirmed.
- Privacy policy text needs legal review.
