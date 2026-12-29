import { gardeners } from './catalog.js'

export const cities = ['Ahmedabad', 'Bengaluru', 'Hyderabad']
export const defaultCity = cities[0]
export const defaultNurseryId = 'nursery-ahmedabad'

const nurseries = [
  { id: defaultNurseryId, name: 'GreenNest Nursery', type: 'Nursery', city: 'Ahmedabad' },
  { id: 'nursery-bengaluru', name: 'Urban Roots Nursery', type: 'Nursery', city: 'Bengaluru' },
  { id: 'nursery-hyderabad', name: 'Deccan Garden Nursery', type: 'Nursery', city: 'Hyderabad' },
]

export function marketProviders(applications = []) {
  return [
    ...nurseries,
    ...gardeners.map(g => ({ id: 'gardener-' + g.id, name: g.name, type: 'Gardener', city: g.city || defaultCity, services: g.services, specialty: g.specialty })),
    ...applications.filter(a => a.status === 'Approved').map(a => ({
      id: 'application-' + a.id, name: a.name, type: a.type, city: a.city || defaultCity,
      services: a.services || [], specialty: a.specialty || 'Garden care',
    })),
  ]
}

export function marketGardeners(applications = []) {
  return marketProviders(applications).filter(p => p.type === 'Gardener').map(p => ({
    ...p, id: p.id, providerId: p.id,
    initials: p.name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase(),
  }))
}

export function productProviderId(product) {
  return product.providerId || defaultNurseryId
}

export function productCity(product, providers) {
  return product.city || providers.find(p => p.id === productProviderId(product))?.city || defaultCity
}

export function serviceSettingsFor(vendor, providerId, serviceName) {
  return vendor.providerServices?.[providerId]?.[serviceName] || (providerId === 'gardener-1' ? vendor.services?.[serviceName] : null) || {}
}
