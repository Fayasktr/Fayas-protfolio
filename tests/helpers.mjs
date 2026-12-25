import { preview } from 'vite'
import { chromium, firefox, webkit } from 'playwright'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export const data = JSON.parse(readFileSync('content.json', 'utf8'))
export const pages = ['index.html','Projects.html','Skills.html','about.html','resume.html',
  'contact.html','portfolio-detailss.html','starter-page.html']

export async function serve(dir = 'dist') {
  const server = await preview({
    configFile: false, root: resolve(dir), build: { outDir: '.' }, appType: 'mpa',
    preview: {host:'127.0.0.1', port:0, open:false}, logLevel:'error'
  })
  return { url:server.resolvedUrls.local[0], stop: () => server.close() }
}

export function launch(name) {
  if (name === 'firefox') return firefox.launch()
  if (name === 'webkit') return webkit.launch()
  const proxy = process.env.TEST_URL?.startsWith('https:') && process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY} : undefined
  return chromium.launch({ proxy, args:['--disable-gpu','--disable-lcd-text','--disable-skia-runtime-opts'], channel:name === 'chromium' ? undefined : name })
}

export async function prepare(page, base, errors, email) {
  page.setDefaultTimeout(7000)
  page.on('pageerror', e => errors.push(page.url() + ' ' + e.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('Failed to load resource')) errors.push(page.url() + ' ' + msg.text())
  })
  page.on('response', response => {
    if (response.url().startsWith(base) && response.status() >= 400) errors.push(response.url() + ' ' + response.status())
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === new URL(base).origin) return route.continue()
    if (url.hostname === 'api.emailjs.com' && email) return email(route)
    if (url.hostname === 'cdn.jsdelivr.net') return route.fulfill({contentType:'text/javascript',body:'window.emailjs={}'})
    // Keep embedded map networks and all third-party traffic out of deterministic tests.
    return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Map</title>'})
  })
}

export async function visit(page, url) {
  const res = await page.goto(url, {waitUntil:'domcontentloaded',timeout:30000})
  if (res && !res.ok()) throw Error(url + ' ' + res.status())
  await page.waitForSelector('#menu:not([hidden])',{state:'attached'})
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map(img => {
      img.loading = 'eager'
      return img.decode()
    }))
  })
}
