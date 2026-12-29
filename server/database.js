import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { cities, marketProviders, marketGardeners, productProviderId, productCity, serviceSettingsFor } from '../shared/market.js'
import { sampleReviews } from '../shared/reviews.js'
import { seedProducts, initialAdminData, services, bookingTimes } from '../shared/catalog.js'

export function initialState() {
  return {
    revision: 0,
    vendor: { updates: {}, listings: [], services: {}, providerServices: {} },
    admin: structuredClone(initialAdminData),
    orders: [],
    bookings: [],
    reviews: structuredClone(sampleReviews),
    notifications: [],
  }
}

function nextId(records) {
  return Math.max(Date.now(), ...records.map(record => Number(record.id) || 0)) + 1
}

function addNotification(state, kind, record) {
  state.notifications ||= []
  state.notifications.push({
    id: nextId(state.notifications), kind, recordId: record.id,
    status: record.status || 'Pending', date: new Date().toISOString(),
  })
}

function migrateNotifications(state) {
  if (state.notifications) return
  state.notifications = [
    ...state.orders.map(item => ({ id: 'legacy-order-' + item.id, kind: 'order', recordId: item.id, status: item.status || 'Pending', date: item.date || null })),
    ...state.bookings.map(item => ({ id: 'legacy-booking-' + item.id, kind: 'booking', recordId: item.id, status: item.status || 'Pending', date: item.createdAt || null })),
  ]
}

function fail(message, status = 400) {
  const error = new Error(message)
  error.status = status
  throw error
}

function applicationDetails(payload) {
  const name = typeof payload.name === 'string' ? payload.name.trim() : ''
  const specialty = typeof payload.specialty === 'string' ? payload.specialty.trim() : ''
  const businessDescription = typeof payload.businessDescription === 'string' ? payload.businessDescription.trim() : ''
  const operatingArea = typeof payload.operatingArea === 'string' ? payload.operatingArea.trim() : ''
  const offered = Array.isArray(payload.services) ? [...new Set(payload.services)].filter(name => services.some(s => s.name === name)) : []
  if (!['Nursery', 'Gardener'].includes(payload.type) || !cities.includes(payload.city) || !name || name.length > 60 ||
    specialty.length > 100 || (payload.type === 'Gardener' && (!specialty || !offered.length)) ||
    !businessDescription || businessDescription.length > 500 || !operatingArea || operatingArea.length > 120 ||
    !['Available', 'Not yet available'].includes(payload.evidenceAvailability)) {
    fail('Complete the business details and choose a supported city.')
  }
  return { name, type: payload.type, city: payload.city, specialty: payload.type === 'Gardener' ? specialty : '',
    services: payload.type === 'Gardener' ? offered : [], businessDescription, operatingArea,
    evidenceAvailability: payload.evidenceAvailability }
}

function checkDuplicateApplication(applications, details, excludeId) {
  if (applications.some(a => a.id !== excludeId && a.name.toLowerCase() === details.name.toLowerCase() &&
    a.type === details.type && (a.city || cities[0]) === details.city)) {
    fail('An application with this name already exists in this city.', 409)
  }
}

export function applyAction(current, action) {
  const state = structuredClone(current)
  const { type, payload = {} } = action
  if (type === 'vendor.save' || type === 'admin.save') {
    const section = type.split('.')[0]
    if (JSON.stringify(state[section]) !== JSON.stringify(payload.base)) {
      fail('This workspace changed elsewhere. Refresh and try your edit again.', 409)
    }
    state[section] = payload.data
  } else if (type === 'application.create') {
    const details = applicationDetails(payload)
    checkDuplicateApplication(state.admin.applications, details)
    state.admin.applications.push({ id: nextId(state.admin.applications), ...details,
      status: 'Pending', submittedAt: new Date().toISOString() })
  } else if (type === 'application.review') {
    const application = state.admin.applications.find(a => a.id === payload.id)
    if (!application || application.status !== 'Pending' || !['Approved', 'Rejected', 'Changes requested'].includes(payload.decision)) {
      fail('Choose a pending application and a review decision.', 409)
    }
    const notes = typeof payload.notes === 'string' ? payload.notes.trim() : ''
    const checks = {
      businessDetails: payload.checks?.businessDetails === true,
      registrationEvidence: payload.checks?.registrationEvidence === true,
      offerings: payload.checks?.offerings === true,
    }
    if (notes.length > 500 || (payload.decision !== 'Approved' && !notes) ||
      (payload.decision === 'Approved' && (!Object.values(checks).every(Boolean) ||
        (application.evidenceAvailability && application.evidenceAvailability !== 'Available')))) {
      fail('Complete the review checklist for approval, or add a reason for the decision.')
    }
    application.status = payload.decision
    application.review = { decision: payload.decision, checks, notes, date: new Date().toISOString() }
  } else if (type === 'application.resubmit') {
    const application = state.admin.applications.find(a => a.id === payload.id)
    if (!application || application.status !== 'Changes requested') fail('This application cannot be resubmitted.', 409)
    const details = applicationDetails(payload.details)
    checkDuplicateApplication(state.admin.applications, details, application.id)
    const previousReviews = [...(application.previousReviews || []), application.review].filter(Boolean)
    Object.assign(application, details, { status: 'Pending', submittedAt: new Date().toISOString(), previousReviews })
    delete application.review
  } else if (type === 'review.create') {
    const product = [...seedProducts, ...state.vendor.listings].find(item => item.id === payload.productId)
    if (!product || state.admin.hiddenProducts.includes(product.id) || state.admin.hiddenCategories.includes(product.category)) {
      fail('This product is unavailable.', 409)
    }
    const name = typeof payload.name === 'string' ? payload.name.trim() : ''
    const text = typeof payload.text === 'string' ? payload.text.trim() : ''
    if (!Number.isInteger(payload.rating) || payload.rating < 1 || payload.rating > 5 || name.length > 40 || text.length < 10 || text.length > 500) {
      fail('Choose a rating and write a review between 10 and 500 characters.')
    }
    state.reviews ||= structuredClone(sampleReviews)
    state.reviews.push({
      id: nextId(state.reviews), productId: product.id, name: name || 'GreenNest guest',
      rating: payload.rating, text, date: new Date().toISOString(),
    })
  } else if (type === 'order.create') {
    if (!Array.isArray(payload.items) || !payload.items.length) fail('Add at least one product.')
    const catalog = [...seedProducts, ...state.vendor.listings].map(item => ({
      stock: 20, ...item, ...state.vendor.updates[item.id],
    }))
    const quantities = new Map()
    for (const item of payload.items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1) fail('Choose a valid quantity.')
      quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity)
    }
    const items = []
    const providers = marketProviders(state.admin.applications)
    let orderCity
    for (const [id, quantity] of quantities) {
      const product = catalog.find(item => item.id === id)
      if (!product || state.admin.hiddenProducts.includes(id) || state.admin.hiddenCategories.includes(product.category) || quantity > product.stock) {
        fail('A product is unavailable or has insufficient stock.', 409)
      }
      const city = productCity(product, providers)
      if (orderCity && orderCity !== city) fail('Products in one order must be from the same city.', 409)
      orderCity = city
      items.push({ id, name: product.name, price: product.price, quantity, providerId: productProviderId(product), city })
      state.vendor.updates[id] = { ...state.vendor.updates[id], stock: product.stock - quantity }
    }
    const order = {
      id: nextId(state.orders), date: new Date().toISOString(), status: 'Pending',
      city: orderCity, items, vendorStatuses: Object.fromEntries(items.map(item => [item.providerId, 'Pending'])),
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }
    state.orders.push(order)
    addNotification(state, 'order', order)
  } else if (type === 'booking.create') {
    const service = services.find(item => item.name === payload.service)
    const available = marketGardeners(state.admin.applications)
    const gardener = payload.gardenerId
      ? available.find(item => item.id === payload.gardenerId)
      : available.find(item => item.name === payload.gardener)
    const settings = gardener && serviceSettingsFor(state.vendor, gardener.id, payload.service)
    const times = settings?.times || bookingTimes
    if (!service || !gardener || !gardener.services.includes(payload.service) ||
      (payload.city && payload.city !== gardener.city) || !/^\d{4}-\d{2}-\d{2}$/.test(payload.date) || !times.includes(payload.time)) {
      fail('Choose a service, gardener and time in the same city.')
    }
    if (state.bookings.some(item => (item.providerId ? item.providerId === gardener.id : item.gardener === gardener.name) &&
      item.date === payload.date && item.time === payload.time && item.status !== 'Rejected')) {
      fail('That gardener and time are already booked. Choose another time.', 409)
    }
    const booking = {
      id: nextId(state.bookings), service: service.name, gardener: gardener.name, providerId: gardener.id,
      city: gardener.city, date: payload.date, time: payload.time,
      price: settings.price ?? service.price, status: 'Pending', createdAt: new Date().toISOString(),
    }
    state.bookings.push(booking)
    addNotification(state, 'booking', booking)
  } else if (type === 'order.status' || type === 'order.vendorStatus') {
    const order = state.orders.find(item => item.id === payload.id)
    if (!order || !['Pending', 'Processing', 'Delivered'].includes(payload.status)) fail('Choose an existing order and status.')
    const providerIds = [...new Set(order.items.map(productProviderId))]
    const statuses = Object.fromEntries(providerIds.map(id => [id, order.vendorStatuses?.[id] || order.status || 'Pending']))
    if (type === 'order.vendorStatus') {
      if (!providerIds.includes(payload.providerId)) fail('This order has no items for that nursery.')
      statuses[payload.providerId] = payload.status
    } else {
      for (const id of providerIds) statuses[id] = payload.status
    }
    const status = Object.values(statuses).every(value => value === 'Delivered') ? 'Delivered'
      : Object.values(statuses).some(value => value !== 'Pending') ? 'Processing' : 'Pending'
    order.vendorStatuses = statuses
    if (order.status !== status) {
      order.status = status
      addNotification(state, 'order', order)
    }
  } else if (type === 'booking.status') {
    const record = state.bookings.find(item => item.id === payload.id)
    if (!record || !['Pending', 'Accepted', 'Rejected', 'Completed'].includes(payload.status)) fail('Choose an existing booking and status.')
    if (record.status !== payload.status) {
      record.status = payload.status
      addNotification(state, 'booking', record)
    }
  } else {
    fail('Unknown action.')
  }
  state.revision += 1
  return state
}

export function openDatabase(filename = resolve('server/data/greennest.sqlite')) {
  mkdirSync(dirname(filename), { recursive: true })
  const db = new DatabaseSync(filename)
  db.exec('CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, data TEXT NOT NULL)')
  db.prepare('INSERT OR IGNORE INTO workspace (id, data) VALUES (1, ?)').run(JSON.stringify(initialState()))
  const read = () => {
    const state = JSON.parse(db.prepare('SELECT data FROM workspace WHERE id = 1').get().data)
    // Older local databases get the sample reviews without losing their existing records.
    state.reviews ??= structuredClone(sampleReviews)
    migrateNotifications(state)
    return state
  }
  const write = db.prepare('UPDATE workspace SET data = ? WHERE id = 1')
  return {
    read,
    action(action) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const next = applyAction(read(), action)
        write.run(JSON.stringify(next))
        db.exec('COMMIT')
        return next
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
    close: () => db.close(),
  }
}
