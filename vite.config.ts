import { defineConfig } from 'vite'
import { isRoute } from './src/content'

export default defineConfig({
  appType: 'mpa',
  base: './',
  publicDir: false,
  build: { rollupOptions: { input: { portfolio: 'src/main.tsx' } } },
  plugins: [{
    name: 'portfolio-pages',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '/').split('?')[0]
        const file = pathname === '/' ? 'index.html' : pathname.slice(1)
        if (!isRoute(file)) return next()
        try {
          const {renderPage} = await server.ssrLoadModule('/src/render.tsx')
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(renderPage(file, '/src/main.tsx', true))
        } catch (error) {
          next(error)
        }
      })
    }
  }]
})
