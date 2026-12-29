import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const output = resolve(process.argv[2] || 'dist')
const html = readFileSync(join(output, 'index.html'), 'utf8')
const entry = html.match(/<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+\.js)"/)?.[1]
const styles = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+\.css)"/g)].map(match => match[1])
if (!entry || !styles.length) throw new Error('Build the app first. The entry script or stylesheet was not found.')

function sizes(paths) {
  return paths.reduce((total, path) => {
    const data = readFileSync(join(output, path.replace(/^\/+/, '')))
    return { raw: total.raw + data.length, gzip: total.gzip + gzipSync(data).length }
  }, { raw: 0, gzip: 0 })
}
const script = sizes([entry])
const css = sizes(styles)
const chunks = readdirSync(join(output, 'assets')).filter(name => name.endsWith('.js')).length
const kib = bytes => (bytes / 1024).toFixed(1) + ' KiB'
console.log('GreenNest production bundle')
console.log('Entry JavaScript: ' + kib(script.raw) + ' raw, ' + kib(script.gzip) + ' gzip')
console.log('Initial CSS: ' + kib(css.raw) + ' raw, ' + kib(css.gzip) + ' gzip')
console.log('JavaScript files including deferred pages: ' + chunks)
console.log('This checks build sizes. Browser loading time also depends on network and device.')
const limits = { script: 100 * 1024, css: 12 * 1024 }
if (script.gzip > limits.script || css.gzip > limits.css) {
  console.error('Initial bundle exceeded the gzip budget of 100 KiB JavaScript or 12 KiB CSS.')
  process.exitCode = 1
}
