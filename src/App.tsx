import { type Route } from './content'
import { useScrollReveal } from './motion'
import { Header, Footer } from './components/Layout'
import { Gallery } from './components/Gallery'
import { Connect } from './components/Common'
import { Hero } from './pages/Home'
import { About, ContactDetails, Skills, StarterPage } from './pages/Profile'
import { Resume } from './pages/Resume'
import { Contact } from './pages/Contact'

type Props = { file: Route, pdf: string }

function Page({ file, pdf }: Props) {
  switch (file) {
    case 'index.html': return <>
      <Hero/>
      <Gallery home/>
      <Skills embedded/>
      <About embedded/>
      <Resume embedded pdf={pdf}/>
      <Contact embedded/>
    </>
    case 'Projects.html': return <><Gallery/><Connect/></>
    case 'Skills.html': return <Skills/>
    case 'about.html': return <About/>
    case 'resume.html': return <Resume pdf={pdf}/>
    case 'contact.html': return <Contact/>
    case 'portfolio-detailss.html': return <ContactDetails/>
    case 'starter-page.html': return <StarterPage/>
  }
}

export function App(props: Props) {
  useScrollReveal()
  return <>
    <Header file={props.file}/>
    <main id="main"><Page {...props}/></main>
    <Footer file={props.file}/>
  </>
}
