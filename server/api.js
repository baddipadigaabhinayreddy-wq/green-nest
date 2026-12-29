import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { openDatabase } from './database.js'

export function createGreenNestApi({ databaseFile } = {}) {
  let database
  const filename = databaseFile || (process.env.GREENNEST_DATA_FILE
    ? resolve(process.env.GREENNEST_DATA_FILE)
    : fileURLToPath(new URL('./data/greennest.sqlite', import.meta.url)))
  function getDatabase() {
    database ||= openDatabase(filename)
    return database
  }
  function middleware(req, res, next) {
    const path = req.url?.split('?')[0]
    if (path !== '/api/state' && path !== '/api/action') return next()
    const respond = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(body))
    }
    if (path === '/api/state' && req.method === 'GET') {
      try { return respond(200, getDatabase().read()) }
      catch { return respond(500, { error: 'Could not read the GreenNest database.' }) }
    }
    if (path !== '/api/action' || req.method !== 'POST') return respond(405, { error: 'Method not available.' })
    let body = ''
    req.setEncoding('utf8')
    req.on('data', chunk => { body += chunk })
    req.on('end', () => {
      try { respond(200, getDatabase().action(JSON.parse(body))) }
      catch (error) { respond(error.status || 400, { error: error.status ? error.message : 'Could not save this change.' }) }
    })
  }
  return { middleware, close() { database?.close(); database = undefined } }
}

export function greenNestApi() {
  const api = createGreenNestApi()
  function attach(server) {
    server.middlewares.use(api.middleware)
    server.httpServer?.once('close', api.close)
  }
  return {
    name: 'greennest-local-api',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}
