import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { isRoute } from './content'

const { file, pdf } = document.body.dataset
if (file && pdf && isRoute(file)) {
  hydrateRoot(document.body, <StrictMode><App file={file} pdf={pdf}/></StrictMode>)
}
