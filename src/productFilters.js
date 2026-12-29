export const defaultFilters = { minPrice: '', maxPrice: '', inStock: false, minRating: '', sort: 'featured' }

export function averageRating(reviews) {
  return reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0
}

export function hasActiveFilters(filters) {
  return Boolean(filters.minPrice !== '' || filters.maxPrice !== '' || filters.inStock || filters.minRating || filters.sort !== 'featured')
}

export function selectProducts(products, { category = 'All plants', query = '', filters = defaultFilters, reviews = [] } = {}) {
  const ratings = new Map()
  for (const review of reviews) {
    const group = ratings.get(review.productId) || []
    group.push(review)
    ratings.set(review.productId, group)
  }
  const rating = id => averageRating(ratings.get(id) || [])
  const min = filters.minPrice === '' ? 0 : Number(filters.minPrice)
  const max = filters.maxPrice === '' ? Infinity : Number(filters.maxPrice)
  const search = query.trim().toLowerCase()
  const result = products.filter(product =>
    (category === 'All plants' || product.category === category || product.tags?.includes(category)) &&
    ([product.name, product.category, ...(product.tags || [])].join(' ')).toLowerCase().includes(search) &&
    product.price >= min && product.price <= max &&
    (!filters.inStock || product.stock > 0) &&
    (!filters.minRating || rating(product.id) >= Number(filters.minRating))
  )
  const comparators = {
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
    rating: (a, b) => rating(b.id) - rating(a.id),
    name: (a, b) => a.name.localeCompare(b.name),
  }
  if (comparators[filters.sort]) result.sort(comparators[filters.sort])
  return result
}
