// After `vite build`: write an index.html per route with that route's title,
// description, share image and canonical URL baked in. Link previews on
// WhatsApp, Facebook and LinkedIn read the raw HTML and never run the app,
// so without this every shared link would show the home page's card.
// Also writes sitemap.xml, robots.txt and 404.html.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

if (process.env.VITE_HASH_ROUTER) {
  console.log('prerender: hash-router preview build, skipped')
  process.exit(0)
}

const DIST = 'dist'
const C = 'src/content'
const json = async (p) => JSON.parse(await readFile(p, 'utf8'))
const folder = async (dir) =>
  Promise.all((await readdir(dir)).filter((f) => f.endsWith('.json')).map((f) => json(path.join(dir, f))))

const site = await json(`${C}/settings/site.json`)
const seo = await json(`${C}/settings/seo.json`)
const concepts = await folder(`${C}/concepts`)
const projects = await folder(`${C}/projects`)
const shell = await readFile(`${DIST}/index.html`, 'utf8')

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function page({ path: p, title, description, image }) {
  const full = title ? `${title} — ${site.name}` : `${site.name} — korporativ hədiyyələr`
  const url = site.url + (p === '/' ? '/' : p)
  const img = site.url + (image || site.share_image)
  const tags = [
    `<title>${esc(full)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(full)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`
  ].join('\n    ')
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace('</head>', `    ${tags}\n  </head>`)
}

const routes = [
  ...Object.values(seo),
  ...concepts.map((c) => ({
    path: `/kataloq/${c.slug}`,
    title: c.title,
    description: c.summary,
    image: c.cover
  })),
  ...projects.map((p) => ({
    path: `/layiheler/${p.slug}`,
    title: `${p.consent ? p.client : p.sector} — ${p.title}`,
    description: p.purpose,
    image: p.cover
  }))
]

for (const r of routes) {
  const dir = path.join(DIST, r.path)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), page(r))
}

await writeFile(
  `${DIST}/404.html`,
  page({ path: '/404', title: 'Səhifə tapılmadı', description: '' }).replace(
    '</head>',
    '    <meta name="robots" content="noindex" />\n  </head>'
  )
)

const today = new Date().toISOString().slice(0, 10)
await writeFile(
  `${DIST}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    routes
      .filter((r) => r.path !== '/mexfilik')
      .map((r) => `  <url><loc>${site.url}${r.path}</loc><lastmod>${today}</lastmod></url>`)
      .join('\n') +
    '\n</urlset>\n'
)
await writeFile(`${DIST}/robots.txt`, `User-agent: *\nDisallow: /admin/\nSitemap: ${site.url}/sitemap.xml\n`)

console.log(`prerender: ${routes.length} routes, sitemap, robots, 404`)
