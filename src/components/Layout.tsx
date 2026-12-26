import { useEffect, useRef, useState } from 'react'
import { c, routes, type Route } from '../content'
import { External, Icon, Period } from './Common'
import { useReady } from '../motion'

const navigation: Route[] = ['index.html', 'Projects.html', 'Skills.html', 'about.html', 'resume.html']

const anchors: Partial<Record<Route, string>> = {
  'index.html': '#hero', 'Projects.html': '#projects', 'Skills.html': '#skills',
  'about.html': '#about', 'resume.html': '#resume', 'contact.html': '#contact'
}

export function Header({ file }: { file: Route }) {
  const home = file === 'index.html'
  const [current, setCurrent] = useState<Route>(file === 'portfolio-detailss.html' ? 'contact.html' : file)
  const href = (path: Route) => home ? anchors[path] : path
  const marker = home ? 'location' : 'page'
  const ready = useReady()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const sections = home ? Object.entries(anchors).map(([route, hash]) => ({
      route: route as Route, node: document.querySelector(hash)!
    })) : []
    const scroll = () => {
      setScrolled(window.scrollY > 6)
      if (!home) return
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const active = sections.filter(({ node }) => node.getBoundingClientRect().top <= Math.max(115, window.innerHeight * .25))
      setCurrent(atEnd ? 'contact.html' : active.at(-1)?.route ?? 'index.html')
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [home])
  useEffect(() => {
    if (!open) return
    const media = matchMedia('(max-width:49rem)')
    const close = () => setOpen(false)
    function outside({ target }: Event) {
      if (target instanceof Node && !menu.current?.contains(target) && !nav.current?.contains(target)) close()
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close()
        menu.current?.focus()
      }
    }
    media.addEventListener('change', close)
    document.addEventListener('keydown', key)
    document.addEventListener('click', outside)
    document.addEventListener('focusin', outside)
    return () => {
      media.removeEventListener('change', close)
      document.removeEventListener('keydown', key)
      document.removeEventListener('click', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className={scrolled ? 'mast scrolled' : 'mast'} id="header">
      <div className="wrap bar">
        <a className="logo" href={href('index.html')} aria-label={c.name + ' home'}>{c.initials}<Period/></a>
        <button hidden={!ready} ref={menu} id="menu" type="button" aria-label="Navigation menu"
          aria-controls="navmenu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span/><span/>
        </button>
        <nav id="navmenu" ref={nav} aria-label="Main" onClick={() => setOpen(false)}>
          {navigation.map(path => <a key={path} href={href(path)} aria-current={path === current ? marker : undefined}>
            {routes[path][0]}
          </a>)}
        </nav>
        <a className="btn dark talk" href={href('contact.html')} aria-current={current === 'contact.html' ? marker : undefined}>
          <Icon name="mail"/>Let’s talk
        </a>
      </div>
    </header>
  </>
}

export function Footer({ file }: { file: Route }) {
  return <footer id="footer">
    <div className="wrap footer-top">
      <div><strong><a href="about.html">{c.name}</a></strong><p>{c.focus}</p></div>
      <nav className="social" aria-label="Social profiles">
        {Object.entries(c.social).map(([name, url]) => <External key={name} href={url}>{name}</External>)}
      </nav>
    </div>
    <div className="wrap foot">
      <span>{'© ' + c.name + '. All rights reserved.'}</span>
      <a id="scroll-top" href="#top">Back to top</a>
    </div>
    {file === 'starter-page.html' && <p className="wrap credits">Original Kelly template by <a href="https://bootstrapmade.com/">BootstrapMade</a> · Distributed by <a href="https://themewagon.com/">ThemeWagon</a></p>}
  </footer>
}
