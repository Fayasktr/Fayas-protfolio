import { useRef, useState, type ReactNode } from 'react'
import { c } from '../content'
import { useReady } from '../motion'

const paths = {
  mail: <><rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 7.6 6a2.3 2.3 0 0 0 2.8 0L21 6"/></>,
  down: <><path d="M12 4v16m-7-7 7 7 7-7"/></>,
  replay: <><path d="M3 4v6h6M3.3 10a9 9 0 1 1 1.9 8"/></>,
  linkedin: <><path stroke="none" fill="currentColor" fillRule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1.1 7.4h3v9.5h-3zm1.5-4.8a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5Zm3.5 4.8h2.85v1.3h.05c.4-.8 1.4-1.6 2.83-1.6 3 0 3.57 1.98 3.57 4.56v5.24h-3v-4.64c0-1.1 0-2.54-1.55-2.54-1.57 0-1.77 1.21-1.77 2.46v4.72H10.1Z"/></>,
  copy: <><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16q-2 0-2-2V6q0-3 3-3h8q2 0 2 2"/></>,
  x: <><path d="m6 6 12 12M6 18 18 6"/></>,
  plus: <><path d="M4 12h16M12 4v16"/></>,
  file: <><path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6"/></>,
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">{paths[name]}</svg>
}

export function External({ href, children, className = '' }: {
  href: string, children: ReactNode, className?: string
}) {
  return <a className={className} href={href} rel="noopener noreferrer" target="_blank">
    {children}<span className="sr"> (new tab)</span>
  </a>
}

export function LinkedIn() {
  return <External href={c.social.LinkedIn} className="btn line"><Icon name="linkedin"/>LinkedIn</External>
}
export function Email() {
  return <a href={'mailto:' + c.email}>{c.email}</a>
}
export function Phone() {
  return <a href={'tel:' + c.phone.replace(/\s/g, '')}>{c.phone}</a>
}
export function Period() {
  return <span className="period" aria-hidden="true">.</span>
}
export function Heading({ children }: { children: string }) {
  return <h2>{children}<Period/></h2>
}
export function Intro({ title, description, embedded }: { title: string, description?: string, embedded?: boolean }) {
  const Title = embedded ? 'h2' : 'h1'
  return <div className="page-intro"><Title>{title}<Period/></Title>{description && <p>{description}</p>}</div>
}
export function Tags({ items }: { items: string[] }) {
  return <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>
}
export function Bullets({ items }: { items: string[] }) {
  return <ul className="features">{items.map(item => <li key={item}>{item}</li>)}</ul>
}
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return <dl className="facts">{rows.map(([label, value]) =>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
  )}</dl>
}

export function CopyEmail() {
  const ready = useReady()
  const result = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(c.email)
      setStatus('Email address copied.')
    } catch {
      setStatus(c.email)
      requestAnimationFrame(() => {
        if (result.current) window.getSelection()?.selectAllChildren(result.current)
      })
    }
  }
  return <>
    <button hidden={!ready} className="btn line copy-email" type="button" data-email={c.email} onClick={copy}>
      <Icon name="copy"/>Copy email
    </button>
    <span className="copy-result" ref={result} role="status">{status}</span>
  </>
}
export function Connect() {
  return <section className="connect"><div className="wrap split">
    <div><Heading>Let’s talk</Heading><p><Email/></p></div>
    <div className="actions">
      <a href="contact.html" className="btn primary"><Icon name="mail"/>Get in touch</a>
      <CopyEmail/>
    </div>
  </div></section>
}
