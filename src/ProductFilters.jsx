import './ProductFilters.css'

export default function ProductFilters({ filters, category, categories, onChange, onCategory, onClear }) {
  function change(field, value) {
    onChange({ ...filters, [field]: value })
  }
  const invalidRange = filters.minPrice !== '' && filters.maxPrice !== '' && Number(filters.minPrice) > Number(filters.maxPrice)
  return <div className="filter-panel" id="product-filters">
    <div className="filter-fields">
      <label>Category<select value={category} onChange={e => onCategory(e.target.value)}>
        <option value="All plants">All products</option>
        {categories.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}
      </select></label>
      <label>Min price (₹)<input type="number" min="0" step="1" placeholder="No minimum" value={filters.minPrice} onChange={e => change('minPrice', e.target.value)} /></label>
      <label>Max price (₹)<input type="number" min="0" step="1" placeholder="No maximum" value={filters.maxPrice} onChange={e => change('maxPrice', e.target.value)} /></label>
      <label>Minimum rating<select value={filters.minRating} onChange={e => change('minRating', e.target.value)}>
        <option value="">Any rating</option><option value="4">4 stars & up</option><option value="3">3 stars & up</option><option value="2">2 stars & up</option>
      </select></label>
      <label>Sort by<select value={filters.sort} onChange={e => change('sort', e.target.value)}>
        <option value="featured">Featured</option><option value="price-low">Price low to high</option>
        <option value="price-high">Price high to low</option><option value="rating">Highest rated</option><option value="name">Name A–Z</option>
      </select></label>
    </div>
    <div className="filter-footer"><label className="stock-filter"><input type="checkbox" checked={filters.inStock} onChange={e => change('inStock', e.target.checked)} /> In stock only</label>
      <button className="text-button" onClick={onClear}>Clear filters</button></div>
    {invalidRange && <p role="alert">Maximum price must be at least the minimum price.</p>}
  </div>
}
