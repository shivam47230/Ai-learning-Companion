import path from 'node:path'
import { pathToFileURL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

function createTutorApiMiddleware() {
  return async (req, res, next) => {
    const reqPath = (req.url || '').split('?')[0]
    if (reqPath !== '/api/tutor') {
      return next()
    }

    try {
      const chunks = []
      for await (const chunk of req) {
        chunks.push(chunk)
      }
      const rawBody = Buffer.concat(chunks).toString('utf8')
      let parsedBody = {}
      if (rawBody) {
        try {
          parsedBody = JSON.parse(rawBody)
        } catch {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Invalid JSON request body.' }))
          return
        }
      }

      req.body = parsedBody

      const wrappedRes = {
        status(code) {
          res.statusCode = code
          return wrappedRes
        },
        setHeader(name, value) {
          res.setHeader(name, value)
          return wrappedRes
        },
        json(payload) {
          if (!res.getHeader('Content-Type')) {
            res.setHeader('Content-Type', 'application/json')
          }
          res.end(JSON.stringify(payload))
          return wrappedRes
        },
        end(data) {
          res.end(data)
          return wrappedRes
        },
      }

      const tutorPath = pathToFileURL(path.resolve(process.cwd(), 'api/tutor.js')).href
      const mod = await import(`${tutorPath}?t=${Date.now()}`)
      await mod.default(req, wrappedRes)
    } catch (error) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json')
      res.end(
        JSON.stringify({
          error: 'Local API middleware error',
          details: error?.message || 'Unknown error',
        }),
      )
    }
  }
}

function localApiPlugin() {
  return {
    name: 'local-api-tutor-middleware',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY
      }
      server.middlewares.use(createTutorApiMiddleware())
    },
    configurePreviewServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY
      }
      server.middlewares.use(createTutorApiMiddleware())
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
})
