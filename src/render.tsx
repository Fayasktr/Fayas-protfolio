import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { canonical, indexed, pageTitle, photos, searchData } from './seo'
import { App } from './App'
import { c, givenName, portraitAlt, routes, type Route } from './content'

// Match the original cache keys so unchanged CSS and PDF URLs stay identical.
function versioned(path: string) {
  const text = readFileSync(path, 'utf8')
  let value = 2166136261
  for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619)
  return path + '?v=' + (value >>> 0).toString(16).padStart(8, '0')
}

export function renderPage(file: Route, client: string, dev = false) {
  const [, description] = routes[file]
  const title = pageTitle(file)
  const pdf = versioned('assets/resume.pdf')
  const css = versioned('assets/css/portfolio.css')
  return '<!doctype html>\n' + renderToString(<html lang="en">
    <head>
      <meta charSet="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <meta name="theme-color" content="#fcfcfa"/>
      {file === 'index.html' && <meta name="google-site-verification" content="Du0eHmLI7M09A0ucp4U7dYrhi2OnzfIdLWZUNfkLkdU"/>}
      <title>{title}</title>
      <link rel="canonical" href={canonical(file)}/>
      <meta name="robots" content={indexed(file) ? 'max-image-preview:large' : 'noindex,follow'}/>
      <meta property="og:site_name" content={c.name}/>
      <meta property="og:type" content={file === 'about.html' ? 'profile' : 'website'}/>
      {file === 'about.html' && <meta property="profile:first_name" content={givenName}/>}
      <meta name="author" content={c.name}/>
      <meta property="og:url" content={canonical(file)}/>
      <meta property="og:title" content={title}/>
      <meta property="og:description" content={description}/>
      <meta property="og:image" content={photos[0]}/>
      <meta property="og:image:alt" content={portraitAlt}/>
      <meta property="og:image:width" content="1254"/>
      <meta property="og:image:height" content="1254"/>
      <meta name="twitter:image:alt" content={portraitAlt}/>
      <meta name="twitter:card" content="summary"/>
      <meta name="twitter:image" content={photos[0]}/>
      {indexed(file) && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: searchData(file) }}/>}
      <meta name="description" content={description}/>
      <link rel="icon" href="favicon.ico?v=2" sizes="16x16 32x32 48x48"/>
      <link rel="icon" href="assets/img/favicon-96.png?v=2" type="image/png" sizes="96x96"/>
      <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png" sizes="180x180"/>
      <link rel="preload" href="assets/fonts/jakarta.ttf" as="font" type="font/ttf" crossOrigin="anonymous"/>
      <link rel="stylesheet" href={css}/>
      {dev && <script type="module" src="/@vite/client"/>}
      <script type="module" src={client}/>
    </head>
    <body id="top" data-file={file} data-pdf={pdf}><App file={file} pdf={pdf}/></body>
  </html>)
}
