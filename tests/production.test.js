import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { createAppServer } from '../server/production.js'

async function startFixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'greennest-server-'))
  const buildDirectory = join(directory, 'dist')
  mkdirSync(join(buildDirectory, 'assets'), { recursive: true })
  writeFileSync(join(buildDirectory, 'index.html'), '<h1>GreenNest fixture</h1>')
  writeFileSync(join(buildDirectory, 'assets', 'app.js'), 'console.log("fixture")')
  const server = createAppServer({ buildDirectory, databaseFile: join(directory, 'data.sqlite') })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(async () => {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
    rmSync(directory, { recursive: true, force: true })
  })
  return 'http://127.0.0.1:' + server.address().port
}

test('standalone server serves the build and local API', async t => {
  const base = await startFixture(t)
  const page = await fetch(base)
  assert.equal(page.status, 200)
  assert.match(await page.text(), /GreenNest fixture/)
  const asset = await fetch(base + '/assets/app.js')
  assert.match(asset.headers.get('content-type'), /javascript/)
  assert.equal((await fetch(base + '/missing')).status, 404)
  const state = await fetch(base + '/api/state')
  assert.equal(state.status, 200)
  assert.equal((await state.json()).bookings.length, 0)
})

test('simultaneous requests cannot reserve the same gardener slot twice', async t => {
  const base = await startFixture(t)
  const booking = { service: 'Home gardening', gardenerId: 'gardener-1', city: 'Ahmedabad', date: '2099-01-01', time: '09:00' }
  function submit(payload) {
    return fetch(base + '/api/action', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'booking.create', payload }),
    })
  }
  const responses = await Promise.all(Array.from({ length: 12 }, () => submit(booking)))
  assert.equal(responses.filter(response => response.status === 200).length, 1)
  assert.equal(responses.filter(response => response.status === 409).length, 11)
  const otherSlot = await submit({ ...booking, time: '11:00' })
  assert.equal(otherSlot.status, 200)
  const state = await (await fetch(base + '/api/state')).json()
  assert.equal(state.bookings.length, 2)
})
