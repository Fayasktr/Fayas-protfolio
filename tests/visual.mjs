import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'
import { launch, pages, prepare, serve, visit } from './helpers.mjs'

const baseline = process.env.BASELINE || '../baseline'
const out = 'test-results'
mkdirSync(out,{recursive:true})
for (const path of ['assets/css/portfolio.css','assets/resume.pdf','assets/fonts/jakarta.ttf']) {
  assert.deepEqual(readFileSync(join('dist',path)),readFileSync(join(baseline,path)),path)
}
const sizes = [[360,800],[390,844],[430,932],[768,1024],[1366,768],[1920,1080]]
const original = await serve(baseline)
const next = await serve()
const browser = await launch(process.env.BROWSER || 'chrome')
const errors = []
let checked = 0
async function compare(pages, label) {
  const snapshots = await Promise.all(pages.map(page => page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name=description]').content,
    headings: [...document.querySelectorAll('h1,h2,h3')].map(h => h.textContent),
    links: [...document.querySelectorAll('a')].map(a => a.getAttribute('href')),
    images: [...document.images].map(img => [img.getAttribute('src'), img.alt]),
    boxes: [...document.querySelectorAll('body *')].map(el => {
      const r = el.getBoundingClientRect()
      return [el.localName, r.x, r.y, r.width, r.height]
    }).filter(box => box[4] > 0)
  }))))
  assert.deepEqual(snapshots[1],snapshots[0],label+' metadata, links, images and geometry')
  const shots = await Promise.all(pages.map(p => p.screenshot({fullPage:true, animations:'disabled'})))
  const [a,b] = shots.map(shot => PNG.sync.read(shot))
  const diff = new PNG({width:a.width,height:a.height})
  const pixels = a.width === b.width && a.height === b.height
    ? pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:0,includeAA:true})
    : -1
  if (pixels) {
    errors.push(label + ': ' + (pixels < 0 ? 'sizes differ ' + a.height + '/' + b.height : pixels + ' changed pixels'))
    for (const [i,shot] of shots.entries()) writeFileSync(join(out,label+'-'+i+'.png'),shot)
    if (pixels > 0) writeFileSync(join(out,label+'-diff.png'),PNG.sync.write(diff))
  }
  checked++
}
try {
  const sources = [original.url, next.url]
  const pair = await Promise.all(sources.map(async base => {
    const page = await browser.newPage({reducedMotion:'reduce'})
    await prepare(page,base,errors)
    return page
  }))
  for (const [width,height] of sizes) {
    await Promise.all(pair.map(p => p.setViewportSize({width,height})))
    for (const file of pages) {
      await Promise.all(pair.map((p,i) => visit(p,sources[i]+file)))
      const label = file.split('.')[0]+'-'+width
      await compare(pair,label)
      if (file === 'Projects.html' && [390,1366].includes(width)) {
        await Promise.all(pair.map(p => p.locator('#hired .expand').click()))
        await Promise.all(pair.map(p => p.locator('dialog[open] img').evaluate(img => img.decode())))
        await compare(pair,label+'-dialog')
      }
    }
    console.log(width, 'px completed', errors.length, 'issues')
  }
  console.log(checked,'comparisons including open dialogs')
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
  await Promise.all([original.stop(),next.stop()])
}
