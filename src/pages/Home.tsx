import { Fragment, useRef } from 'react'
import { c, instagram, speakerAlt } from '../content'
import { useMotion, usePointerDepth } from '../motion'
import { Icon, LinkedIn, Period } from '../components/Common'

export function Hero() {
  const stage = usePointerDepth<HTMLDivElement>('stage')
  const hero = useRef<HTMLElement>(null)
  const motion = useMotion()
  function replay() {
    const node = hero.current
    if (!node || !motion) return
    node.classList.add('restarting')
    void node.offsetWidth
    node.classList.remove('restarting')
  }
  return <section className="hero" id="hero" ref={hero}>
    <div className="wrap intro">
      <div className="copy">
        <p className="hello">Hi, I’m</p>
        <h1 aria-label={c.name}>{c.name.split(' ').map((word, i) => <Fragment key={i}>{i > 0 && ' '}<span className="name-word">{word}</span></Fragment>)}<Period/></h1>
        <p className="role">{c.role}</p>
        <p className="blurb">{c.intro}</p>
        <div className="actions">
          <a className="btn primary to-work" href="#projects">View projects<Icon name="down"/></a>
          <LinkedIn/>
        </div>
        <nav className="social hero-profiles" aria-label="More profiles">
          {Object.entries(c.social).filter(([name]) => name !== 'LinkedIn').map(([name, url]) =>
            <a key={name} href={url} rel="me noopener noreferrer" target="_blank">
              {name === 'Instagram' ? 'Instagram @' + instagram : name}<span className="sr"> (new tab)</span>
            </a>)}
        </nav>
      </div>
      <div className="stage" ref={stage}>
        <div className="disc" aria-hidden="true">
          <div className="orbit"><i></i><i></i></div>
        </div>
        <div className="dots" aria-hidden="true"></div>
        <div className="badge frontend" aria-hidden="true">
          <svg className="sketch code" viewBox="0 0 99 69" aria-hidden="true"><path pathLength="1" d="M26 11 5 32l20 19m36-46L38 63m36-48 20 19-22 18"/></svg>React
        </div>
        <div className="badge backend" aria-hidden="true">
          <svg className="sketch braces" viewBox="0 0 75 63" aria-hidden="true"><path pathLength="1" d="M24 4C5 2 24 28 4 31c20 3 1 29 20 28M51 4c19-2 0 24 20 27-20 3-1 29-20 28"/></svg>Node.js
        </div>
        <button className="replay" type="button" hidden={!motion} onClick={replay}><Icon name="replay"/>Replay intro</button>
        <img src={c.portrait} width="1254" height="1254" fetchPriority="high" alt={speakerAlt}/>
      </div>
    </div>
    </section>
}
