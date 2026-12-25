import { c, featured } from '../content'
import { Bullets, Connect, Email, External, Heading, Icon, Intro, Phone } from '../components/Common'
import { ProjectDetails } from '../components/ProjectDetails'

export function Resume({ pdf, embedded = false }: { pdf: string, embedded?: boolean }) {
  const { training } = c
  return <>
    <section className="wrap section resume" id="resume">
      <div className="split">
        <Intro embedded={embedded} title="Résumé"/>
        <a className="btn dark" href={pdf} download="Fayas-KP-Resume.pdf"><Icon name="file"/>Download PDF résumé</a>
      </div>
      <div className="summary">
        <h2>{c.name + ' · ' + c.role}</h2><p>{c.summary}</p>
        <div className="social">
          <span>{c.city}</span><Phone/><Email/>
          <External href={c.portfolio}>{c.portfolio.replace(/^https:\/\/(www\.)?/, '')}</External>
          <External href={c.social.GitHub}>GitHub</External>
          <External href={c.social.LinkedIn}>LinkedIn</External>
        </div>
      </div>
      <div className="resume-cols">
        <div>
          <Heading>Experience and training</Heading>
          <div className="entry">
            <span>{training.period}</span>
            <h3>{training.role + ', ' + training.organisation}</h3>
            <p>{training.program}</p><Bullets items={training.highlights}/>
          </div>
          <Heading>Technical skills</Heading>
          <dl className="resume-skills">
            {c.skills.map(group => <div key={group.title}><dt>{group.title}</dt><dd>{group.tools.join(', ')}</dd></div>)}
          </dl>
          <Heading>Education</Heading>
          {c.education.map(e => <div key={e.degree} className="entry">
            <span>{e.period}</span><h3>{e.degree}</h3><p>{e.place}</p>{e.detail && <p>{e.detail}</p>}
          </div>)}
          <div className="entry"><h3>Languages</h3><p>{c.languages.join(', ')}</p></div>
        </div>
        <div>
          <Heading>Projects</Heading>
          {featured.map(project => <div className="entry" key={project.id}>
            {project.context && <span>{project.context}</span>}
            <h3>{project.title + ' · ' + project.subtitle}</h3>
            <ProjectDetails project={project} resume/>
          </div>)}
          <a className="text-link" href={embedded ? '#projects' : 'Projects.html'}>See all projects</a>
        </div>
      </div>
    </section>
    {!embedded && <Connect/>}
  </>
}
