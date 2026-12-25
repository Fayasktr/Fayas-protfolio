import { useEffect, useRef, useState } from 'react'
import { c, routes, type Route } from '../content'
import { External, Icon, Period } from './Common'
import { useReady } from '../motion'

const navigation: Route[] = ['index.html', 'Projects.html', 'Skills.html', 'about.html', 'resume.html']

export function Header({ file }: { file: Route }) {
  const current = file === 'portfolio-detailss.html' ? 'contact.html' : file
  const ready = useReady()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 6)
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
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
        <a className="logo" href="index.html" aria-label={c.name + ' home'}>{c.initials}<Period/></a>
        <button hidden={!ready} ref={menu} id="menu" type="button" aria-label="Navigation menu"
          aria-controls="navmenu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span/><span/>
        </button>
        <nav id="navmenu" ref={nav} aria-label="Main" onClick={() => setOpen(false)}>
          {navigation.map(path => <a key={path} href={path} aria-current={path === current ? 'page' : undefined}>
            {routes[path][0]}
          </a>)}
        </nav>
        <a className="btn dark talk" href="contact.html" aria-current={current === 'contact.html' ? 'page' : undefined}>
          <Icon name="mail"/>Let’s talk
        </a>
      </div>
    </header>
  </>
}

export function Footer({ file }: { file: Route }) {
  return <footer id="footer">
    <div className="wrap footer-top">
      <div><strong>{c.name}</strong><p>{c.focus}</p></div>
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
