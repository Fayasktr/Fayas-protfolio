import { c, givenName, github, instagram, portraitAlt } from '../content'
import { Connect, Email, External, Facts, Intro, LinkedIn, Phone, Tags } from '../components/Common'

export function Skills({ embedded = false }: { embedded?: boolean }) {
  return <>
    <section className="wrap section" id="skills">
      <Intro embedded={embedded} title="Technical skills" description="The tools I use to build, test and run web and mobile apps."/>
      {embedded && <div className="headline-skills"><Tags items={c.headlineSkills}/></div>}
      <div className="skill-list">
        {c.skills.map(skill => <div className="skill-row" key={skill.title}>
          <div><h2>{skill.title}</h2><p>{skill.description}</p></div><Tags items={skill.tools}/>
        </div>)}
      </div>
      <div className="practice split">
        <div><h2>Data structures &amp; algorithms</h2><p>Follow my problem-solving practice on LeetCode.</p></div>
        <External href={c.social.LeetCode} className="btn dark">LeetCode · fayas_ktr</External>
      </div>
    </section>
    {!embedded && <Connect/>}
  </>
}

export function About({ embedded = false }: { embedded?: boolean }) {
  return <>
    <section className="wrap section about" id="about">
      <div>
        <img loading={embedded ? "lazy" : undefined} className="about-img" src={c.aboutPhoto} width="1254" height="1254" alt={portraitAlt}/>
        <Facts rows={[
          ['Hometown', c.city], ['Education', c.education.map(e => e.degree).join(' · ')],
          ['Email', <Email/>], ['Phone', <Phone/>], ['Languages', c.languages.join(', ')]
        ]}/>
      </div>
      <div>
        <Intro embedded={embedded} title={embedded ? 'About me' : 'About ' + c.name}/>
        <h2 className="sub">{c.focus}</h2>
        <p>Hi, I’m {givenName}. You can find me on Instagram as{' '}
          <a className="text-link" rel="me" href={c.social.Instagram}>@{instagram}</a>{' '}
          and on GitHub as <a className="text-link" rel="me" href={c.social.GitHub}>@{github}</a>.
        </p>
        {c.about.map(text => <p key={text}>{text}</p>)}
        <p>{'I’m a ' + c.training.role + ' at ' + c.training.organisation + ' (Kochi training centre). I write and test Node.js services and review teammates’ code during Scrum sprints.'}</p>
        <div className="actions"><a className="btn dark" href={embedded ? '#resume' : 'resume.html'}>View résumé</a><LinkedIn/></div>
      </div>
    </section>
    {!embedded && <Connect/>}
  </>
}

export function ContactDetails() {
  return <section className="wrap section legacy">
    <Intro title={'Contact ' + c.name} description="For backend collaboration, full-stack projects and software engineering enquiries."/>
    <Facts rows={[['Location', c.city], ['Phone', <Phone/>], ['Email', <Email/>]]}/>
    <a href="contact.html" className="btn primary">Open contact form</a>
  </section>
}

export function StarterPage() {
  return <section className="wrap section legacy">
    <Intro title="Starter section" description="Use this page as a starting point for a new portfolio section."/>
    <a className="btn dark" href="index.html">Back home</a>
  </section>
}
