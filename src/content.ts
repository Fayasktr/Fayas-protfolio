import content from '../content.json'

type Education = typeof content.education[number] & { detail?: string }
export const c: Omit<typeof content, 'education'> & { education: Education[] } = content
export type Project = typeof c.projects[number]
export const featured = c.projects.filter(project => project.featured)
export const routes = {
  'index.html': ['Home', c.name + ' · ' + c.role + '. ' + c.intro],
  'Projects.html': ['Projects', 'Explore ' + featured.map(p => p.title).join(', ') + ' and other work by ' + c.name + '.'],
  'Skills.html': ['Skills', 'Languages, frontend, backend, databases, cloud hosting, DevOps, testing and system design.'],
  'about.html': ['About', c.about[0]],
  'resume.html': ['Résumé', c.summary],
  'contact.html': ['Contact', 'Contact ' + c.name + ' for engineering work or project collaborations.'],
  'portfolio-detailss.html': ['Contact ' + c.name, 'Location and contact information for ' + c.name + '.'],
  'starter-page.html': ['Starter page', 'A reusable starter page for this portfolio.']
} as const
export type Route = keyof typeof routes
export function isRoute(file: string): file is Route {
  return Object.hasOwn(routes, file)
}
