// Turns the single-mode build into one HTML file that opens by double-click.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

const TYPES = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml' }
const dataUri = (file) => `data:${TYPES[file.split('.').pop().toLowerCase()]};base64,${readFileSync(file).toString('base64')}`

const assets = {}
for (const folder of ['img', 'projects', 'fallback', 'certificates']) {
  if (!existsSync(`public/${folder}`)) continue
  for (const file of readdirSync(`public/${folder}`)) {
    if (!TYPES[file.split('.').pop().toLowerCase()]) continue
    // certificates are looked up by file name, everything else without its extension
    const key = folder === 'certificates' ? `${folder}/${file}` : `${folder}/${file.replace(/\.webp$/, '')}`
    assets[key] = dataUri(`public/${folder}/${file}`)
  }
}

const html = readFileSync('dist-single/index.html', 'utf8')
  .replace('./favicon.svg', () => dataUri('public/favicon.svg'))
  .replace('<head>', () => `<head>\n<script>window.__ASSETS__=${JSON.stringify(assets)}</script>`)
writeFileSync('Mufid-Portfolio-preview.html', html)
console.log(`Mufid-Portfolio-preview.html ${(html.length / 1e6).toFixed(1)} MB`)
