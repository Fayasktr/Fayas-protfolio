import assert from 'node:assert/strict'
import { launch, pages, prepare, serve, visit, data } from './helpers.mjs'

const remote = process.env.TEST_URL
const server = remote ? null : await serve()
const base = remote ? new URL('/',remote).href : server.url
const errors = []
const engines = (process.env.BROWSER || 'chrome').split(',')
const waitFor = (page, fn) => page.waitForFunction(fn, null, {timeout: 9000})

async function test(engine) {
  const browser = await launch(engine)
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'})
    const sent = []
    const logged = []
    let reply
    await prepare(page,base,errors,async route => {
      const headers = { 'access-control-allow-origin':'*', 'access-control-allow-methods':'OPTIONS,POST',
        'access-control-allow-headers':'content-type' }
      if (route.request().method() === 'OPTIONS') return route.fulfill({status:200,headers,body:''})
      sent.push(route.request().postDataJSON())
      const status = await new Promise(resolve => { reply = resolve })
      return route.fulfill({status,headers,body: status === 200 ? 'OK' : 'Server error'})
    })
    const el = s => page.locator(s)
    for (const file of pages) {
      await visit(page,base+file)
      assert.equal(await el('h1').count(),1)
      assert.equal(await el('body').getAttribute('data-file'),file)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),file)
      assert.ok(await page.evaluate(() => [...document.images].every(img => img.naturalWidth > 0)),file)
      assert.ok(await page.evaluate(() => !!document.querySelector('link[rel=stylesheet]').sheet))
      logged.push(await page.title())
    }
    assert.equal(new Set(logged).size,8)
    console.log(engine,'all pages, titles and images passed')
    await visit(page,base)
    assert.equal(await el('.hello').textContent(),'Hi, I’m')
    assert.equal(await el('.project').count(), data.projects.length)
    assert.ok(await el('.replay').isVisible())
    await el('.replay').click()
    assert.ok(await page.evaluate(() => document.querySelector('#hero').getAnimations({subtree:true}).length > 0))
    if (await page.evaluate(() => matchMedia('(hover:hover) and (pointer:fine)').matches)) {
      await el('.stage').hover({position:{x:60,y:55}})
      await waitFor(page, () => parseFloat(document.querySelector('.stage').style.getPropertyValue('--x')) < 0)
    }
    await el('a.to-work').click()
    await waitFor(page, () => location.hash === '#projects' && window.scrollY > 80 && document.querySelector('.mast.scrolled'))
    await waitFor(page, () => document.querySelector('.project.in-view'))
    await page.emulateMedia({reducedMotion:'reduce'})
    await waitFor(page, () => document.querySelector('.replay').hidden && !document.querySelector('.in-view'))
    assert.deepEqual(await el('main > section').evaluateAll(nodes => nodes.map(n => n.id)),
      ['hero','projects','skills','about','resume','contact'])
    assert.equal(await el('.stage img').getAttribute('src'),data.portrait)
    assert.equal(await el('.about-img').getAttribute('src'),data.aboutPhoto)
    for (const id of ['skills','about','resume','projects']) {
      await el('#navmenu a[href="#'+id+'"]').click()
      await el('#navmenu a[href="#'+id+'"][aria-current="location"]').waitFor()
      assert.equal(new URL(page.url()).hash,'#'+id)
    }
    await el('button.expand').first().waitFor()
    assert.equal(await el('.project').count(),7)
    for (const kind of ['Full stack','Developer tools','UI practice','All']) {
      const button = el('[data-filter="' + kind + '"]')
      await button.click()
      const shown = data.projects.filter(p => kind === 'All' || p.type === kind)
      assert.deepEqual(await el('.project:visible').evaluateAll(nodes=>nodes.map(n=>n.id)),shown.map(p=>p.id))
      assert.equal(await button.getAttribute('aria-pressed'),'true')
      assert.match(await el('#count').textContent(),new RegExp('^'+shown.length+' project'))
    }
    for (const p of data.projects) {
      await el('#'+p.id+' .expand').click()
      await el('dialog[open]').waitFor()
      assert.equal(await el('#project-name').textContent(),p.title)
      assert.equal(await el('dialog .case p').first().textContent(),p.summary)
      assert.deepEqual(await el('dialog li:not(.tags li)').allTextContents(),p.features)
      await page.keyboard.press('Escape')
      await el('dialog').waitFor({state:'hidden'})
      await waitFor(page,()=>document.activeElement.classList.contains('expand'))
    }
    await el('[data-filter="UI practice"]').click()
    await page.evaluate(() => { location.hash = 'hired' })
    await el('dialog[open]').waitFor()
    assert.equal(await el('#project-name').textContent(),'HireD')
    assert.equal(await el('.project:visible').count(),7)
    await page.mouse.click(2,2)
    await el('dialog').waitFor({state:'hidden'})
    await page.emulateMedia({reducedMotion:'no-preference'})
    await visit(page,base+'Projects.html?direct=1#spotq')
    await el('dialog[open]').waitFor()
    assert.equal(await el('#project-name').textContent(),'spotQ')
    assert.doesNotMatch(await el('#detail-body').textContent(),/loyalty/i)
    await el('dialog').evaluate(d => Promise.all(d.getAnimations().map(a => a.finished)))
    await el('dialog .close').click()
    await el('dialog').waitFor({state:'hidden'})
    console.log(engine,'motion, filters, open/close, focus and direct links passed')

    await page.setViewportSize({width:390,height:844})
    await page.emulateMedia({reducedMotion:'reduce'})
    await visit(page,base)
    await el('#menu').click()
    assert.ok(await el('#navmenu').isVisible())
    await page.keyboard.press('Escape')
    assert.equal(await el('#menu').getAttribute('aria-expanded'),'false')
    assert.ok(await el('#menu').evaluate(node=>node === document.activeElement))
    await el('#menu').click()
    await el('#navmenu a[href="#resume"]').click()
    await page.waitForURL('**/#resume')
    const download = el('a[download]')
    assert.equal(await download.getAttribute('download'),'Fayas-KP-Resume.pdf')
    const pdf = await page.evaluate(async () => {
      const response = await fetch(document.querySelector('a[download]').href)
      return [response.status, (await response.text()).slice(0,5)]
    })
    assert.deepEqual(pdf,[200,'%PDF-'])
    await page.goBack()
    await el('.hello').waitFor()
    await page.goForward()
    await el('#resume').waitFor()
    await el('.talk').click()
    await page.waitForURL('**/#contact')
    await el('#contact-form button:enabled').waitFor()
    await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{
      configurable:true, value:{writeText: async text => { window.testEmail = text }}
    }))
    await el('.copy-email').click()
    await waitFor(page,()=>document.querySelector('.copy-result').textContent === 'Email address copied.')
    assert.equal(await page.evaluate(()=>window.testEmail),data.email)
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await el('.copy-email').click()
    await waitFor(page,()=>window.getSelection()?.toString().includes('@'))
    assert.equal(await el('iframe').getAttribute('src'),data.map)
    await el('#contact-form button').click()
    assert.equal(await el('[aria-invalid="true"]').count(),4)
    assert.equal(await page.evaluate(()=>document.activeElement.id),'name')
    const fill = async () => {
      for (const [id,value] of Object.entries({name:' Test ',email:'qa@example.com',subject:' Test message ',message:'Browser simulation'})) {
        await el('#'+id).fill(value)
      }
    }
    await fill()
    await el('#email').fill('invalid')
    await el('#contact-form button').click()
    assert.equal(await el('[aria-invalid="true"]').count(),1)
    assert.equal(sent.length,0)
    await el('#email').fill('qa@example.com')
    async function send(code) {
      reply = undefined
      await el('#contact-form button').click()
      await page.evaluate(()=>document.querySelector('#contact-form').requestSubmit())
      assert.equal(await el('#contact-form [readonly]').count(),4)
      assert.ok(await el('#contact-form button').isDisabled())
      for (let i=0;i<120 && !reply;i++) await new Promise(resolve=>setTimeout(resolve,50))
      assert.ok(reply,'Missing mocked EmailJS request')
      reply(code)
      await el('#contact-form button:enabled').waitFor()
    }
    await send(200)
    assert.equal(sent.length,1)
    assert.deepEqual(sent[0].template_params,{from_name:'Test',from_email:'qa@example.com',subject:'Test message',message:'Browser simulation'})
    assert.equal(await el('#message').inputValue(),'')
    assert.equal(await el('#status').getAttribute('class'),'success')
    await fill()
    await send(500)
    assert.equal(sent.length,2)
    assert.equal(await el('#status').getAttribute('class'),'error')
    assert.equal(await el('#message').inputValue(),'Browser simulation')
    console.log(engine,'mobile menu, history, PDF, clipboard, simulated EmailJS success and failure passed')

    const offline = await browser.newPage({javaScriptEnabled:false,viewport:{width:360,height:800}})
    await prepare(offline,base,errors)
    await offline.goto(base+'Projects.html')
    assert.ok(await offline.locator('#navmenu').isVisible())
    assert.equal(await offline.locator('.case:visible').count(),7)
    await offline.goto(base+'contact.html')
    assert.ok(await offline.locator('noscript a').isVisible())
    assert.ok(await offline.locator('button[type=submit]').isDisabled())
    console.log(engine,'no-JavaScript fallback passed')
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
}

try {
  for (const engine of engines) await test(engine)
} finally { await server?.stop() }
