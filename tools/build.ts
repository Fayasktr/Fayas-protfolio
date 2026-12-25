import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { build } from 'vite'
import { c, isRoute, routes } from '../src/content'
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
