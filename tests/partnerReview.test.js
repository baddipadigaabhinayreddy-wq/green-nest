import test from 'node:test'
import assert from 'node:assert/strict'
import { initialState, applyAction } from '../server/database.js'
import { marketProviders } from '../shared/market.js'

const details = {
  type: 'Nursery', name: 'Sample Meadow Nursery', city: 'Hyderabad',
  operatingArea: 'Central Hyderabad', businessDescription: 'Indoor plants and planters',
  evidenceAvailability: 'Available',
}
const checks = { businessDetails: true, registrationEvidence: true, offerings: true }
const action = (state, type, payload) => applyAction(state, { type, payload })

test('business review requires a completed checklist before approval', () => {
  let state = action(initialState(), 'application.create', details)
  const id = state.admin.applications.at(-1).id
  assert.throws(() => action(state, 'application.review', { id, decision: 'Approved', checks: { businessDetails: true } }))
  state = action(state, 'application.review', { id, decision: 'Approved', checks })
  assert.equal(state.admin.applications.at(-1).status, 'Approved')
  assert.equal(marketProviders(state.admin.applications).some(p => p.name === details.name), true)
  assert.throws(() => action(state, 'application.review', { id, decision: 'Rejected', notes: 'Example' }))
})

test('requested changes can be resubmitted and reviewed again', () => {
  let state = action(initialState(), 'application.create', { ...details, evidenceAvailability: 'Not yet available' })
  const id = state.admin.applications.at(-1).id
  assert.throws(() => action(state, 'application.review', { id, decision: 'Approved', checks }))
  assert.throws(() => action(state, 'application.review', { id, decision: 'Changes requested' }))
  state = action(state, 'application.review', { id, decision: 'Changes requested', notes: 'Confirm evidence availability.' })
  assert.equal(marketProviders(state.admin.applications).some(p => p.name === details.name), false)
  state = action(state, 'application.resubmit', { id, details })
  assert.equal(state.admin.applications.at(-1).status, 'Pending')
  assert.equal(state.admin.applications.at(-1).previousReviews[0].notes, 'Confirm evidence availability.')
  state = action(state, 'application.review', { id, decision: 'Approved', checks })
  assert.equal(state.admin.applications.at(-1).status, 'Approved')
})

test('applications require business details and reject duplicates', () => {
  assert.throws(() => action(initialState(), 'application.create', { ...details, operatingArea: '' }))
  const state = action(initialState(), 'application.create', details)
  assert.throws(() => action(state, 'application.create', details))
})
