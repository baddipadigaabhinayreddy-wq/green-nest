import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultFilters, hasActiveFilters, selectProducts } from '../src/productFilters.js'

const products = [
  { id: 1, name: 'Monstera', category: 'Indoor plants', price: 649, stock: 3 },
  { id: 2, name: 'Aloe', category: 'Indoor plants', price: 299, stock: 0 },
  { id: 3, name: 'Trowel', category: 'Garden tools', price: 199, stock: 4 },
]
const reviews = [{ productId: 1, rating: 4 }, { productId: 1, rating: 5 }, { productId: 3, rating: 3 }]
const ids = items => items.map(item => item.id)

test('combines category, price, stock and rating filters', () => {
  const filters = { ...defaultFilters, minPrice: '200', maxPrice: '700', inStock: true, minRating: '4' }
  assert.equal(hasActiveFilters(filters), true)
  assert.deepEqual(ids(selectProducts(products, { category: 'Indoor plants', filters, reviews })), [1])
})

test('sorts the full matching collection and preserves original order', () => {
  assert.deepEqual(ids(selectProducts(products, { filters: { ...defaultFilters, sort: 'price-low' } })), [3, 2, 1])
  assert.deepEqual(ids(selectProducts(products, { filters: { ...defaultFilters, sort: 'rating' }, reviews })), [1, 3, 2])
  assert.deepEqual(ids(products), [1, 2, 3])
})

test('search and empty ranges return matching results', () => {
  assert.deepEqual(ids(selectProducts(products, { query: 'aloe' })), [2])
  assert.deepEqual(selectProducts(products, { filters: { ...defaultFilters, minPrice: '800', maxPrice: '100' } }), [])
  assert.equal(hasActiveFilters(defaultFilters), false)
})
