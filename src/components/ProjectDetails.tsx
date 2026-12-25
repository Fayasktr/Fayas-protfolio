import type { Project } from '../content'
import { Bullets, External, Tags } from './Common'

type Props = { project: Project }

export function Cover({ project }: Props) {
  return <div className="cover">
    <img loading="lazy" width="800" height="530" src={'assets/img/work/' + project.id + '.svg'} alt=""/>
  </div>
}

export function ProjectDetails({ project: p, resume = false }: Props & { resume?: boolean }) {
  return <>
    {!resume && p.context && <strong className="context">{p.context}</strong>}
    {(!resume || p.teamStack) && <p>{p.summary}</p>}
    {p.teamStack && <strong className="project-label">My contributions</strong>}
    <Bullets items={p.features}/>
    {!resume && (p.teamStack ? <>
      <strong className="project-label">Team technology</strong>
      <dl className="project-stack">
        {p.teamStack.map(([name, tools]) => <div key={name}><dt>{name}</dt><dd>{tools}</dd></div>)}
      </dl>
    </> : <Tags items={p.tools}/>)}
    {(p.demo || p.source) && <div className="actions">
      {p.demo && <External href={p.demo} className="btn dark">{p.demoLabel || 'Live demo'}</External>}
      {p.source && <External href={p.source} className="btn line">Source code</External>}
    </div>}
  </>
}
