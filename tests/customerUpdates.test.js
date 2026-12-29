import test from 'node:test'
import assert from 'node:assert/strict'
import { customerUpdates, updateDescription } from '../src/customerUpdates.js'
import { selectProducts } from '../src/productFilters.js'
import { seedProducts } from '../shared/catalog.js'

test('updates include only this browser’s activity and newest events first', () => {
  const events = [
    { id: 1, kind: 'order', recordId: 7, status: 'Pending', date: '2026-01-01' },
    { id: 2, kind: 'booking', recordId: 8, status: 'Accepted', date: '2026-01-03' },
    { id: 3, kind: 'order', recordId: 9, status: 'Delivered', date: '2026-01-04' },
  ]
  const updates = customerUpdates(events, { orders: [7], bookings: [8] })
  assert.deepEqual(updates.map(item => item.id), [2, 1])
  assert.equal(updateDescription(updates[0]).href, '#/activity/bookings')
  assert.deepEqual(customerUpdates(events, {}), [])
})

test('outdoor plants, flowering plants and seeds have matching catalog results', () => {
  const products = seedProducts.map(item => ({ ...item, stock: 20 }))
  assert.deepEqual(selectProducts(products, { category: 'Outdoor plants' }).map(item => item.id), [9, 21])
  assert.deepEqual(selectProducts(products, { category: 'Seeds' }).map(item => item.id), [5, 23])
  assert.deepEqual(selectProducts(products, { category: 'Flowering plants' }).map(item => item.id), [9, 21])
})
