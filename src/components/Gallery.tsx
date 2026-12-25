import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { c, featured, type Project } from '../content'
import { useMotion, usePointerDepth, useReady } from '../motion'
import { Heading, Icon, Intro } from './Common'
import { Cover, ProjectDetails } from './ProjectDetails'

function Card({ project, hidden, interactive, onOpen }: {
  project: Project, hidden: boolean, interactive: boolean, onOpen: () => void
}) {
  const ref = usePointerDepth<HTMLElement>('card')
  return <article className="project" ref={ref} id={project.id} data-kind={project.type} hidden={hidden}>
    <Cover project={project}/>
    <div className="caption">
      <div><h3>{project.title}</h3><p>{project.subtitle}</p>
        {project.role && <p className="project-role">{project.role}</p>}
      </div>
      <button className="expand" aria-label={'View ' + project.title + ' details'} aria-haspopup="dialog"
        hidden={!interactive} onClick={onOpen}><Icon name="plus"/></button>
    </div>
    <div className="case" hidden={interactive}><ProjectDetails project={project}/></div>
  </article>
}

function startPose(cover: Element, dialog: HTMLDialogElement) {
  const source = cover.getBoundingClientRect()
  const end = dialog.getBoundingClientRect()
  if (source.bottom <= 0 || source.top >= window.innerHeight) return 'translateY(32px) scale(.92)'
  const x = source.left + source.width / 2 - end.left - end.width / 2
  const y = source.top + source.height / 2 - end.top - end.height / 2
  return 'translate(' + x * .65 + 'px,' + y * .65 + 'px) scale(.59)'
}

function ProjectDialog({ project, onClose }: { project: Project | null, onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const animation = useRef<Animation | null>(null)
  const origin = useRef('')
  const motion = useMotion()
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog || !project) return
    const cover = document.getElementById(project.id)?.querySelector('.cover')
    if (!dialog.open) {
      dialog.showModal()
      dialog.scrollTop = 0
      if (motion && cover && dialog.animate) {
        origin.current = startPose(cover, dialog)
        animation.current = dialog.animate([
          { opacity: .15, transform: origin.current },
          { opacity: 1, transform: 'scale(1.015)', offset: .76 },
          { opacity: 1, transform: 'none' }
        ], { duration: 460, easing: 'cubic-bezier(.2,.76,.25,1)' })
      }
    } else if (!motion && dialog.classList.contains('leaving')) dialog.close()
    return () => animation.current?.cancel()
  }, [project, motion])

  function dismiss() {
    const dialog = ref.current!
    if (dialog.classList.contains('leaving')) return
    if (!motion || !dialog.animate) return dialog.close()
    animation.current?.cancel()
    dialog.classList.add('leaving')
    animation.current = dialog.animate([
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: origin.current || 'translateY(22px) scale(.88)' }
    ], { duration: 220, easing: 'cubic-bezier(.5,0,.85,.45)' })
    animation.current.onfinish = () => dialog.close()
  }

  return <dialog ref={ref} id="detail" aria-labelledby="project-name"
    onCancel={e => { e.preventDefault(); dismiss() }}
    onClick={e => {
      if (e.target !== e.currentTarget) return
      const box = e.currentTarget.getBoundingClientRect()
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dismiss()
    }}
    onClose={e => {
      e.currentTarget.classList.remove('leaving')
      animation.current?.cancel()
      origin.current = ''
      if (project) document.getElementById(project.id)?.querySelector('button')?.focus({ preventScroll: true })
      onClose()
    }}>
    <form method="dialog" onSubmit={e => { e.preventDefault(); dismiss() }}>
      <button className="close" type="submit" aria-label="Close project" autoFocus><Icon name="x"/></button>
    </form>
    <div id="detail-body">{project && <>
      <Cover project={project}/>
      <div className="detail-info">
        <h2 id="project-name">{project.title}</h2>
        <div className="case"><ProjectDetails project={project}/></div>
      </div>
    </>}</div>
  </dialog>
}

export function Gallery({ home = false }: { home?: boolean }) {
  const items = home ? featured : c.projects
  const filters = ['All', ...new Set(items.map(p => p.type))]
  const ready = useReady()
  const interactive = ready && typeof HTMLDialogElement !== 'undefined' && !!HTMLDialogElement.prototype.showModal
  const motion = useMotion()
  const [filter, setFilter] = useState<string | null>(null)
  const [active, setActive] = useState<Project | null>(null)
  const cards = useRef<HTMLDivElement>(null)
  const positions = useRef(new Map<HTMLElement, DOMRect>())
  const visible = (p: Project) => !filter || filter === 'All' || p.type === filter
  const count = items.filter(visible).length

  function choose(kind: string) {
    if (kind === filter) return
    if (motion) {
      cards.current?.querySelectorAll<HTMLElement>('.project:not([hidden])').forEach(card => {
        positions.current.set(card, card.getBoundingClientRect())
      })
    }
    setFilter(kind)
  }

  // Measure again after React has applied the filter, before the browser paints.
  useLayoutEffect(() => {
    const animations: Animation[] = []
    for (const [card, old] of positions.current) {
      if (card.hidden || !motion || !card.animate) continue
      const rect = card.getBoundingClientRect()
      const dx = old.left - rect.left, dy = old.top - rect.top
      if (dx || dy) animations.push(card.animate([
        { translate: dx + 'px ' + dy + 'px' }, { translate: '0px 0px' }
      ], { duration: 430, easing: 'cubic-bezier(.18,.78,.2,1)' }))
    }
    positions.current.clear()
    return () => animations.forEach(a => a.cancel())
  }, [filter, motion])

  useEffect(() => {
    if (!interactive) return
    function fromHash() {
      const project = items.find(p => '#' + p.id === location.hash)
      if (project && !document.querySelector('#detail[open]')) {
        setFilter(kind => kind && kind !== project.type ? 'All' : kind)
        setActive(project)
      }
    }
    window.addEventListener('hashchange', fromHash)
    fromHash()
    return () => window.removeEventListener('hashchange', fromHash)
  }, [items, interactive])

  return <section className={home ? 'work band' : 'work'} id="projects" aria-label="Projects">
    <div className="wrap">
      <div className="project-head">
        {home ? <Heading>Selected projects</Heading> : <Intro title="Projects"/>}
        <div className="filters" role="group" aria-label="Filter projects" hidden={!ready}>
          {filters.map(kind => <button key={kind} type="button" aria-pressed={kind === (filter ?? 'All')}
            data-filter={kind} onClick={() => choose(kind)}>{kind}</button>)}
        </div>
      </div>
      <p id="count" className="sr" role="status">{filter && count + (count === 1 ? ' project' : ' projects') + ' shown.'}</p>
      <div className="cards" ref={cards}>
        {items.map(p => <Card key={p.id} project={p} hidden={!visible(p)} interactive={interactive} onOpen={() => setActive(p)}/>)}
      </div>
      {home && <a className="btn line more" href="Projects.html">All projects</a>}
    </div>
    <ProjectDialog project={active} onClose={() => setActive(null)}/>
  </section>
}
