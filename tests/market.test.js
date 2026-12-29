import test from 'node:test'
import assert from 'node:assert/strict'
import { initialState, applyAction } from '../server/database.js'
import { marketProviders, marketGardeners, productCity, serviceSettingsFor } from '../shared/market.js'

test('partner applications appear as providers after approval', () => {
  let state = applyAction(initialState(), { type: 'application.create', payload: {
    type: 'Gardener', name: 'Sample Garden Care', city: 'Bengaluru',
    specialty: 'Plant care', services: ['Plant care & pruning'],
    businessDescription: 'Sample gardening business', operatingArea: 'Central Bengaluru', evidenceAvailability: 'Available',
  } })
  const application = state.admin.applications.at(-1)
  assert.equal(application.status, 'Pending')
  assert.equal(marketGardeners(state.admin.applications).some(p => p.name === application.name), false)
  const base = state.admin
  state = applyAction(state, { type: 'admin.save', payload: {
    base, data: { ...base, applications: base.applications.map(a => a.id === application.id ? { ...a, status: 'Approved' } : a) },
  } })
  const provider = marketGardeners(state.admin.applications).find(p => p.name === application.name)
  assert.equal(provider.city, 'Bengaluru')
  assert.throws(() => applyAction(state, { type: 'booking.create', payload: {
    gardenerId: provider.id, city: 'Ahmedabad', service: 'Plant care & pruning', date: '2099-01-01', time: '09:00',
  } }))
  state = applyAction(state, { type: 'booking.create', payload: {
    gardenerId: provider.id, city: 'Bengaluru', service: 'Plant care & pruning', date: '2099-01-01', time: '09:00',
  } })
  assert.equal(state.bookings[0].providerId, provider.id)
})

test('city orders and partner status totals are separated', () => {
  let state = initialState()
  const base = state.admin
  state = applyAction(state, { type: 'admin.save', payload: { base, data: {
    ...base, applications: [...base.applications, { id: 42, name: 'Second Nursery', type: 'Nursery', city: 'Ahmedabad', status: 'Approved' }],
  } } })
  const vendor = state.vendor
  state = applyAction(state, { type: 'vendor.save', payload: { base: vendor, data: {
    ...vendor, listings: [{ id: 30, name: 'Sample plant', category: 'Indoor plants', price: 100, stock: 5,
      providerId: 'application-42', city: 'Ahmedabad' }],
  } } })
  assert.throws(() => applyAction(state, { type: 'order.create', payload: { items: [{ id: 1, quantity: 1 }, { id: 20, quantity: 1 }] } }))
  state = applyAction(state, { type: 'order.create', payload: { items: [{ id: 1, quantity: 1 }, { id: 30, quantity: 1 }] } })
  const order = state.orders[0]
  assert.equal(order.city, 'Ahmedabad')
  state = applyAction(state, { type: 'order.vendorStatus', payload: { id: order.id, providerId: 'application-42', status: 'Delivered' } })
  assert.equal(state.orders[0].status, 'Processing')
  assert.equal(state.orders[0].vendorStatuses['nursery-ahmedabad'], 'Pending')
  state = applyAction(state, { type: 'order.vendorStatus', payload: { id: order.id, providerId: 'nursery-ahmedabad', status: 'Delivered' } })
  assert.equal(state.orders[0].status, 'Delivered')
  assert.equal(productCity({ providerId: 'nursery-bengaluru' }, marketProviders()), 'Bengaluru')
})

test('service pricing and slots are per gardener', () => {
  const vendor = { services: { 'Home gardening': { price: 700 } },
    providerServices: { 'gardener-2': { 'Home gardening': { price: 900, times: ['11:00'] } } } }
  assert.equal(serviceSettingsFor(vendor, 'gardener-1', 'Home gardening').price, 700)
  assert.equal(serviceSettingsFor(vendor, 'gardener-2', 'Home gardening').price, 900)
  assert.deepEqual(serviceSettingsFor(vendor, 'gardener-3', 'Home gardening'), {})
})
