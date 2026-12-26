import content from '../content.json'

type Education = typeof content.education[number] & { detail?: string }
export const c: Omit<typeof content, 'education'> & { education: Education[] } = content
export const givenName = c.name.split(' ')[0]
export const github = new URL(c.social.GitHub).pathname.split('/')[1]
export const instagram = new URL(c.social.Instagram).pathname.split('/')[1]
export const portraitAlt = c.name + ', ' + c.role + ' from ' + c.city
export const speakerAlt = c.name + ' speaking into a microphone'
export type Project = typeof c.projects[number]
export const featured = c.projects.filter(project => project.featured)
export const routes = {
  'index.html': ['Home', c.name + ' · ' + c.role + '. ' + c.intro],
  'Projects.html': ['Projects', 'Explore ' + featured.map(p => p.title).join(', ') + ' and other work by ' + c.name + '.'],
  'Skills.html': ['Skills', 'Languages, frontend, backend, databases, cloud hosting, DevOps, testing and system design.'],
  'about.html': ['About', 'Meet ' + c.name + ', a full stack developer from ' + c.city + ', building React apps and Node.js APIs. Find ' + givenName + ' on Instagram (@' + instagram + '), GitHub and LinkedIn.'],
  'resume.html': ['Résumé', c.summary],
  'contact.html': ['Contact', 'Contact ' + c.name + ' for engineering work or project collaborations.'],
  'portfolio-detailss.html': ['Contact ' + c.name, 'Location and contact information for ' + c.name + '.'],
  'starter-page.html': ['Starter page', 'A reusable starter page for this portfolio.']
} as const
export type Route = keyof typeof routes
export function isRoute(file: string): file is Route {
  return Object.hasOwn(routes, file)
}
