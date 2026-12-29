import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { openDatabase } from '../server/database.js'

function temporaryDatabase(t) {
  const dir = mkdtempSync(join(tmpdir(), 'greennest-test-'))
  const filename = join(dir, 'test.sqlite')
  const db = openDatabase(filename)
  t.after(() => { db.close(); rmSync(dir, { recursive: true, force: true }) })
  return { db, filename }
}

test('orders use catalog prices, reduce stock and persist after reopening', t => {
  const { db, filename } = temporaryDatabase(t)
  const state = db.action({ type: 'order.create', payload: { items: [{ id: 1, quantity: 2 }] } })
  assert.equal(state.orders[0].total, 1298)
  assert.equal(state.vendor.updates[1].stock, 18)
  const reopened = openDatabase(filename)
  try { assert.equal(reopened.read().orders[0].total, 1298) } finally { reopened.close() }
  assert.throws(() => db.action({ type: 'order.create', payload: { items: [{ id: 1, quantity: 19 }] } }))
  assert.equal(db.read().orders.length, 1)
})

test('bookings and status changes persist and occupied slots are rejected', t => {
  const { db } = temporaryDatabase(t)
  const payload = { service: 'Home gardening', gardener: 'Meera Rao', date: '2099-01-01', time: '09:00' }
  const state = db.action({ type: 'booking.create', payload })
  assert.equal(state.bookings[0].price, 799)
  assert.throws(() => db.action({ type: 'booking.create', payload }))
  const updated = db.action({ type: 'booking.status', payload: { id: state.bookings[0].id, status: 'Accepted' } })
  assert.equal(updated.bookings[0].status, 'Accepted')
})

test('dashboard updates persist and stale edits do not overwrite newer changes', t => {
  const { db } = temporaryDatabase(t)
  const base = db.read().admin
  const data = { ...base, hiddenProducts: [1] }
  db.action({ type: 'admin.save', payload: { base, data } })
  assert.throws(() => db.action({ type: 'admin.save', payload: { base, data } }))
  assert.throws(() => db.action({ type: 'order.create', payload: { items: [{ id: 1, quantity: 1 }] } }))
  assert.deepEqual(db.read().admin.hiddenProducts, [1])
})

test('product reviews persist and remain associated with the selected product', t => {
  const { db, filename } = temporaryDatabase(t)
  const state = db.action({ type: 'review.create', payload: {
    productId: 2, rating: 4, name: 'Demo gardener', text: 'The leaves look healthy.',
  } })
  const review = state.reviews.at(-1)
  assert.equal(review.productId, 2)
  assert.equal(review.rating, 4)
  assert.equal(review.name, 'Demo gardener')
  const reopened = openDatabase(filename)
  try { assert.equal(reopened.read().reviews.at(-1).text, 'The leaves look healthy.') } finally { reopened.close() }
  assert.throws(() => db.action({ type: 'review.create', payload: { productId: 2, rating: 6, text: 'Sample review text.' } }))
  assert.throws(() => db.action({ type: 'review.create', payload: { productId: 999, rating: 5, text: 'Sample review text.' } }))
})

test('customer updates record creation and actual status changes', t => {
  const { db } = temporaryDatabase(t)
  const created = db.action({ type: 'order.create', payload: { items: [{ id: 1, quantity: 1 }] } })
  const order = created.orders.at(-1)
  assert.equal(created.notifications.at(-1).recordId, order.id)
  assert.equal(created.notifications.at(-1).status, 'Pending')
  const changed = db.action({ type: 'order.status', payload: { id: order.id, status: 'Delivered' } })
  assert.equal(changed.notifications.at(-1).status, 'Delivered')
  assert.equal(changed.notifications.length, 2)
  const unchanged = db.action({ type: 'order.status', payload: { id: order.id, status: 'Delivered' } })
  assert.equal(unchanged.notifications.length, 2)
  const booking = db.action({ type: 'booking.create', payload: {
    service: 'Home gardening', gardener: 'Meera Rao', date: '2099-01-01', time: '09:00',
  } }).bookings.at(-1)
  const accepted = db.action({ type: 'booking.status', payload: { id: booking.id, status: 'Accepted' } })
  assert.equal(accepted.notifications.at(-1).kind, 'booking')
  assert.equal(accepted.notifications.at(-1).status, 'Accepted')
})
