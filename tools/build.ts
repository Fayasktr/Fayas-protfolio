import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { build } from 'vite'
import { c, isRoute, routes } from '../src/content'
import { canonical, indexed, photos, root } from '../src/seo'
import { renderPage } from '../src/render'

const result = await build()
const output = Array.isArray(result) ? result[0] : result
if (!('output' in output)) throw Error('Expected a completed Vite build')
const client = output.output.find(part => part.type === 'chunk' && part.isEntry)
if (!client) throw Error('Missing client bundle')

// Only publish files referenced by the portfolio, omitting development and legacy files.
const assets = [
  'assets/css/portfolio.css', 'assets/fonts/jakarta.ttf', 'assets/fonts/OFL.txt',
  'favicon.ico', 'assets/img/favicon-96.png', 'assets/img/apple-touch-icon.png',
  'assets/img/fk.svg', c.portrait, decodeURIComponent(c.aboutPhoto), 'assets/resume.pdf',
  ...c.projects.map(project => 'assets/img/work/' + project.id + '.svg')
]
for (const path of assets) {
  const to = join('dist', path)
  mkdirSync(dirname(to), { recursive: true })
  copyFileSync(path, to)
}
for (const file of Object.keys(routes)) {
  if (isRoute(file)) writeFileSync(join('dist', file), renderPage(file, client.fileName))
}

const sitemap = Object.keys(routes).filter(isRoute).filter(indexed).map(file => {
  const images = file === 'index.html' ? photos : file === 'about.html' ? photos.slice(0, 1) : []
  return '  <url><loc>' + canonical(file) + '</loc>' +
    images.map(src => '<image:image><image:loc>' + src + '</image:loc></image:image>').join('') +
    '</url>'
})
writeFileSync('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...sitemap, '</urlset>', ''
].join('\n'))
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + root + 'sitemap.xml\n')
