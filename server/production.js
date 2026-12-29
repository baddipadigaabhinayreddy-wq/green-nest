import { createServer } from 'node:http'
import { createReadStream, existsSync, readdirSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createGreenNestApi } from './api.js'

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
}

function buildFileMap(directory) {
  const files = new Map()
  function collect(folder, prefix = '') {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name)
      const url = prefix + '/' + encodeURIComponent(entry.name)
      if (entry.isDirectory()) collect(path, url)
      else if (entry.isFile()) files.set(url, path)
    }
  }
  collect(directory)
  files.set('/', join(directory, 'index.html'))
  return files
}

export function createAppServer({
  buildDirectory = fileURLToPath(new URL('../dist/', import.meta.url)), databaseFile,
} = {}) {
  if (!existsSync(join(buildDirectory, 'index.html'))) {
    throw new Error('GreenNest build not found. Run npm run build first.')
  }
  const files = buildFileMap(buildDirectory)
  const api = createGreenNestApi({ databaseFile })
  const server = createServer((req, res) => {
    api.middleware(req, res, () => {
      const path = new URL(req.url || '/', 'http://localhost').pathname
      const file = files.get(path)
      if (!file || !['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(404)
        res.end('Page not found')
        return
      }
      const extension = extname(file).toLowerCase()
      res.setHeader('Content-Type', contentTypes[extension] || 'application/octet-stream')
      if (path.startsWith('/assets/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      else if (extension === '.html') res.setHeader('Cache-Control', 'no-cache')
      if (req.method === 'HEAD') { res.end(); return }
      const stream = createReadStream(file)
      stream.on('error', () => { if (!res.headersSent) res.writeHead(500); res.end() })
      stream.pipe(res)
    })
  })
  server.once('close', api.close)
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 3000)
  const host = process.env.HOST || '127.0.0.1'
  const server = createAppServer()
  server.listen(port, host, () => {
    console.log('GreenNest standalone server listening on http://' + host + ':' + port)
  })
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => process.exit(0)))
  }
}
