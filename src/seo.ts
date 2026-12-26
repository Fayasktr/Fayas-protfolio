import { c, routes, type Route } from './content'

export const root = 'https://www.fayaskp.com/'
export const absolute = (path: string) => new URL(path, root).href
export const canonical = (file: Route) => file === 'index.html' ? root : absolute(file)
export const photos = [absolute(c.aboutPhoto), absolute(c.portrait)]
export const indexed = (file: Route) => file !== 'starter-page.html' && file !== 'portfolio-detailss.html'

export function searchData(file: Route) {
  const home = file === 'index.html'
  const about = file === 'about.html'
  const url = canonical(file)
  const person = {
    '@type': 'Person', '@id': root + '#person', name: c.name, url: root,
    jobTitle: c.role, image: about ? [photos[0]] : photos,
    sameAs: Object.values(c.social).map(link => link.split('?')[0])
  }
  const website = {
    '@type': 'WebSite', '@id': root + '#website', name: c.name,
    alternateName: 'fayaskp.com', url: root, publisher: { '@id': person['@id'] }
  }
  const page = {
    '@type': about ? 'ProfilePage' : 'WebPage', '@id': url + '#page', url,
    name: pageTitle(file), description: routes[file][1], isPartOf: { '@id': website['@id'] },
    ...(home || about ? { mainEntity: { '@id': person['@id'] },
      primaryImageOfPage: { '@type': 'ImageObject', contentUrl: photos[0] } } : {})
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, person, page] })
    .replaceAll('<', '\\u003c')
}

export function pageTitle(file: Route) {
  return file === 'index.html' ? c.name + ' | ' + c.role + ' in ' + c.city
    : routes[file][0] + ' | ' + c.name
}
