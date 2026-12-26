import { c, givenName, github, instagram, portraitAlt, speakerAlt, routes, type Route } from './content'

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
    givenName, alternateName: [givenName, instagram, github],
    description: c.about[0], mainEntityOfPage: { '@id': absolute('about.html#page') },
    jobTitle: c.role, image: about ? [photos[0]] : photos,
    homeLocation: { '@type': 'Place', name: c.city },
    sameAs: Object.values(c.social)
  }
  const images = person.image.map((src, i) => ({
    '@type': 'ImageObject', '@id': src + '#image', url: src, contentUrl: src,
    name: i === 0 ? portraitAlt : speakerAlt, about: { '@id': person['@id'] },
    encodingFormat: 'image/png', width: 1254, height: 1254
  }))
  const website = {
    '@type': 'WebSite', '@id': root + '#website', name: c.name,
    alternateName: 'fayaskp.com', url: root, publisher: { '@id': person['@id'] }
  }
  const page = {
    '@type': about ? 'ProfilePage' : 'WebPage', '@id': url + '#page', url,
    name: pageTitle(file), description: routes[file][1], isPartOf: { '@id': website['@id'] },
    ...(home || about ? { mainEntity: { '@id': person['@id'] },
      primaryImageOfPage: { '@id': images[0]['@id'] }, image: images.map(img => ({ '@id': img['@id'] })) } : {})
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, person, page, ...images] })
    .replaceAll('<', '\\u003c')
}

export function pageTitle(file: Route) {
  if (file === 'about.html') return 'About ' + c.name + ' | ' + c.role + ' (@' + instagram + ')'
  return file === 'index.html' ? c.name + ' | ' + c.role + ' from ' + c.city
    : routes[file][0] + ' | ' + c.name
}
