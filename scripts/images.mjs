// Builds responsive WebP variants for everything in public/uploads (the CMS
// media folder) and a manifest the <Img> component reads for srcset and
// intrinsic size. Skips files whose variants are already newer than the source.
import sharp from 'sharp'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

const SRC = 'public/uploads'
const OUT = 'public/img'
const MANIFEST = 'src/generated/images.json'
const WIDTHS = [480, 800, 1200, 1800]

const fresh = async (src, out) => {
  try {
    return (await stat(out)).mtimeMs >= (await stat(src)).mtimeMs
  } catch {
    return false
  }
}

await mkdir(OUT, { recursive: true })
await mkdir(path.dirname(MANIFEST), { recursive: true })

const manifest = {}
for (const file of (await readdir(SRC)).sort()) {
  if (!/\.(jpe?g|png|webp)$/i.test(file)) continue
  const src = path.join(SRC, file)
  const base = file.replace(/\.[^.]+$/, '')
  const meta = await sharp(src).metadata()
  const widths = WIDTHS.filter((w) => w < meta.width).concat(meta.width)

  for (const w of widths) {
    const out = path.join(OUT, `${base}-${w}.webp`)
    if (await fresh(src, out)) continue
    await sharp(src).resize(w).webp({ quality: 78 }).toFile(out)
  }

  // a 16px blur-up placeholder, inlined so the frame is never empty
  const lqip = await sharp(src).resize(16).webp({ quality: 40 }).toBuffer()
  manifest[`/uploads/${file}`] = {
    w: meta.width,
    h: meta.height,
    base,
    widths,
    lqip: `data:image/webp;base64,${lqip.toString('base64')}`
  }
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 1))
console.log(`images: ${Object.keys(manifest).length} sources`)
