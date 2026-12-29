import './Wishlist.css'

export function HeartIcon({ filled = false, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.8 8.7c0 4.2-4.2 7.5-8.8 11-4.6-3.5-8.8-6.8-8.8-11a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z" />
  </svg>
}

export function WishlistButton({ product, saved, onToggle, className = '' }) {
  return <button type="button" className={`wish-toggle ${saved ? 'is-saved' : ''} ${className}`}
    aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`}
    aria-pressed={saved} onClick={() => onToggle(product.id)}>
    <HeartIcon filled={saved} />
  </button>
}

export default function Wishlist({ products, savedIds, onToggle, onAdd, onBrowse }) {
  const available = savedIds.map(id => products.find(product => product.id === id)).filter(Boolean)
  const unavailable = savedIds.filter(id => !products.some(product => product.id === id))
  return <section className="page-width wishlist-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="#top">Home</a><span>/</span><span aria-current="page">Wishlist</span></nav>
    <div className="cart-page-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> YOUR GREENNEST SPACE</div>
      <h1>My wishlist</h1></div><span className="cart-item-count">{savedIds.length} saved</span></div>
    <p className="wishlist-note">Your favorites are saved in this browser.</p>
    {!savedIds.length && <div className="cart-empty"><span className="category-icon"><HeartIcon size={28} /></span>
      <h2>Your wishlist is empty</h2><p>Tap the heart on any plant or product to save it here.</p>
      <button className="primary-button" onClick={onBrowse}>Explore products</button>
    </div>}
    {!!available.length && <div className="wishlist-list">{available.map(product => <article className="wishlist-item" key={product.id}>
      <a className="wishlist-photo" href={`#/product/${product.id}`}><img src={product.image} alt={product.name} loading="lazy" /></a>
      <div className="wishlist-info"><small>{product.category}</small><h2><a href={`#/product/${product.id}`}>{product.name}</a></h2>
        <p>₹{product.price} · {product.stock ? 'In stock' : 'Out of stock'}</p>
        <div className="wishlist-actions"><button className="primary-button" disabled={!product.stock} onClick={() => onAdd(product)}>Add to cart</button>
          <button className="text-button" onClick={() => onToggle(product.id)}>Remove</button></div>
      </div>
    </article>)}</div>}
    {!!unavailable.length && <div className="wishlist-unavailable"><p>Some saved products are no longer available.</p>
      <button className="text-button" onClick={() => unavailable.forEach(onToggle)}>Remove unavailable products</button></div>}
  </section>
}
