import { seedProducts as productSeeds, services, bookingTimes } from '../shared/catalog.js'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { getState, sendAction } from './greenNestApi'
import './App.css'
import './VendorDashboard.css'
import Wishlist, { HeartIcon, WishlistButton } from './Wishlist'
import ProductReviews, { RatingSummary } from './ProductReviews'
import ProductFilters from './ProductFilters.jsx'
import { defaultFilters, hasActiveFilters, selectProducts } from './productFilters'
import CustomerUpdates from './CustomerUpdates.jsx'
import { customerUpdates } from './customerUpdates.js'
import { CitySelector, PartnerApplication } from './MarketLocation'
import { cities, defaultCity, marketProviders, marketGardeners, productProviderId, productCity, serviceSettingsFor } from '../shared/market.js'
import hero from './assets/greennest/hero-monstera.jpg'
import monstera from './assets/greennest/monstera-leaves.jpg'
import rubber from './assets/greennest/rubber-plant.jpg'
import zebra from './assets/greennest/zebra-succulent.jpg'
import aloe from './assets/greennest/aloe.jpg'
import flowers from './assets/greennest/flowers.jpg'
import planters from './assets/greennest/succulents.jpg'
import tools from './assets/greennest/gardening.jpg'

const VendorDashboard = lazy(() => import('./VendorDashboard'))
const AdminDashboard = lazy(() => import('./AdminDashboard'))
const ProfilePreview = lazy(() => import('./ProfilePreview'))

const productImages = { 20: rubber, 21: flowers, 22: zebra, 23: flowers, 1: monstera, 2: rubber, 3: zebra, 4: aloe, 5: flowers, 6: planters, 7: tools, 8: zebra, 9: flowers }
const seedProducts = productSeeds.map(item => ({ ...item, image: productImages[item.id] }))
// Demo descriptions for the product details page.
const productDetails = {
  1: { description: 'A statement tropical plant with sculptural, split leaves. Give it room to climb as it grows.', water: 'Water when the top layer of soil feels dry.', use: 'Indoor foliage' },
  2: { description: 'A sturdy indoor favourite with glossy, broad leaves and an upright growth habit.', water: 'Let the top of the soil dry between waterings.', use: 'Indoor foliage' },
  3: { description: 'A compact succulent with striking striped leaves, suited to a sunny shelf or desk.', water: 'Allow the soil to dry fully before watering.', use: 'Small indoor spaces' },
  4: { description: 'A compact, textured succulent that brings a little greenery to small spaces.', water: 'Water sparingly once the soil has dried.', use: 'Sunny shelves' },
  5: { description: 'Grow cheerful poppy flowers from seed in a sunny garden bed or container.', water: 'Keep the seedbed lightly moist while germinating.', use: 'Outdoor flower growing' },
  6: { description: 'A varied set of compact succulents for starting a collection or decorating a shelf.', water: 'Let the potting mix dry between waterings.', use: 'Indoor plant collection' },
  7: { description: 'A handy small trowel for scooping potting mix, transplanting and everyday garden work.', water: 'Clean and dry the tool after use.', use: 'Potting and transplanting' },
  9: { description: 'A California poppy for sunny outdoor beds and containers.', water: 'Water when the topsoil dries and allow excess water to drain.', use: 'Sunny outdoor gardens' },
  8: { description: 'A mint-coloured ceramic planter for displaying a small potted plant.', water: 'Use a nursery pot inside and empty any collected water.', use: 'Indoor plant display' },
}

const seedCategories = [
  { name: 'Indoor plants', icon: 'plant', hint: 'For your living space' },
  { name: 'Flowering plants', icon: 'flower', hint: 'A little colour' },
  { name: 'Outdoor plants', icon: 'leaf', hint: 'For sunny gardens' },
  { name: 'Seeds', icon: 'seed', hint: 'Grow from seed' },
  { name: 'Pots & planters', icon: 'pot', hint: 'Homes for your plants' },
  { name: 'Garden tools', icon: 'tools', hint: 'Essentials for growing' },
]

function localDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
function tomorrow() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return localDate(date)
}
function readableDate(value) {
  return new Date(value + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}
function readableTime(value) {
  const [hours, minutes] = value.split(':').map(Number)
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`
}

function Icon({ name, size = 22 }) {
  const paths = {
    logo: <><path d="M12 21c0-7 1-12 7-17 1 7-1 13-7 15"/><path d="M12 17C6 17 3 13 3 7c6 0 10 3 10 8"/><path d="M7 11c3 3 5 6 5 10M16 11l-4 10"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    bag: <><path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></>,
    arrow: <><path d="M4 12h15M14 7l5 5-5 5"/></>,
    plant: <><path d="M6 16h12l-2 6H8l-2-6ZM12 16V8M12 12C6 12 4 9 4 5c5 0 8 3 8 7ZM12 9c0-5 3-7 8-8 0 5-3 8-8 8Z"/></>,
    flower: <><path d="M12 15v7M12 20c-4 0-6-2-7-5 4 0 6 2 7 5Z"/><circle cx="12" cy="8" r="2"/><path d="M10 6C6 1 3 7 8 9c-4 4 1 7 4 3 3 4 8 1 4-3 5-2 2-8-2-3 1-6-5-6-4 0Z"/></>,
    pot: <><path d="M5 11h14v3H5zM7 14l2 8h6l2-8M12 11V6M12 8C8 8 6 5 6 2c4 0 6 2 6 6ZM12 6c1-4 3-5 7-5 0 4-3 6-7 7"/></>,
    tools: <><path d="m5 21 9-9m-1-3 3-5 4 4-4 5-3-4ZM4 4l4 4m-5-2 3-3m2 6 11 11m-3-5 4-4"/></>,
    seed: <><path d="M5 19C2 12 9 5 19 4c1 10-4 18-12 16Z"/><path d="M4 22c3-6 7-10 12-14"/></>,
    leaf: <><path d="M20 3C8 3 3 7 4 15c1 6 13 6 16-12Z"/><path d="M3 22c4-7 8-11 14-15"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h3m3 0h3"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function ProductDetails({ product, catalog, onAdd, saved, onToggle, reviews, onReview, productLocation, providerName, city, onCity }) {
  const [quantity, setQuantity] = useState(1)
  const details = productDetails[product.id] || { description: product.care, use: product.category, water: product.care }
  const related = catalog.filter(item => item.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 3)

  return (
    <section className="page-width detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="#top">Home</a><span>/</span><a href="#collection">Collection</a><span>/</span><span aria-current="page">{product.name}</span>
      </nav>
      <div className="detail-layout">
        <div className="detail-photo"><img src={product.image} alt={product.name} /></div>
        <div className="detail-copy">
          <div className="eyebrow"><span className="eyebrow-line"></span> {product.category}</div>
          <h1>{product.name}</h1>
          <p className="detail-price">₹{product.price}</p>
          <p className="market-product-location">{providerName} · {productLocation}</p>
          <RatingSummary reviews={reviews} />
          <p className="detail-description">{details.description}</p>
          <div className="detail-facts">
            <p><Icon name="leaf" size={20} /><span><strong>Best for</strong> {details.use}</span></p>
            <p><Icon name="plant" size={20} /><span><strong>Care & use</strong> {product.care}</span></p>
          </div>
          <div className="detail-purchase">
            <div className="quantity detail-quantity" aria-label="Product quantity">
              <button aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => setQuantity(n => n - 1)}>−</button>
              <span aria-live="polite">{quantity}</span>
              <button aria-label="Increase quantity" disabled={quantity >= Math.min(99, product.stock)} onClick={() => setQuantity(n => n + 1)}>+</button>
            </div>
            {productLocation !== city ? <button className="primary-button" onClick={() => onCity(productLocation)}>Shop in {productLocation}</button> :
              <button className="primary-button" disabled={!product.stock} onClick={() => onAdd(product, quantity)}><Icon name="bag" size={19} /> {product.stock ? 'Add to cart · ₹' + product.price * quantity : 'Out of stock'}</button>}
            <WishlistButton product={product} saved={saved} onToggle={onToggle} />
          </div>
          <div className="detail-care"><h2>Care notes</h2><p>{details.water}</p></div>
        </div>
      </div>
      <ProductReviews product={product} reviews={reviews} onSubmit={onReview} />
      <section className="related-section">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> KEEP EXPLORING</div><h2>You may also like</h2></div></div>
        <div className="related-grid">{related.map(item => <a className="related-card" href={`#/product/${item.id}`} key={item.id}>
          <img src={item.image} alt="" loading="lazy" /><span><strong>{item.name}</strong><small>₹{item.price}</small></span><Icon name="arrow" size={18} />
        </a>)}</div>
      </section>
    </section>
  )
}

// Visual account screens. This preview does not create accounts or send form data.
function AccountPreview({ mode }) {
  const [previewShown, setPreviewShown] = useState(false)
  const isSignup = mode === 'signup'

  return (
    <section className="page-width account-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="#top">Home</a><span>/</span><span aria-current="page">{isSignup ? 'Sign up' : 'Login'}</span>
      </nav>
      <div className="account-layout">
        <div className="account-art">
          <img src={hero} alt="Monstera in a bright interior" />
          <div className="account-art-copy"><span className="eyebrow">GREENNEST NURSERY</span><h2>Grow your green space.</h2></div>
        </div>
        <div className="account-form-wrap">
          <div className="eyebrow"><span className="eyebrow-line"></span> YOUR GREENNEST SPACE</div>
          <h1>{isSignup ? 'Create an account' : 'Welcome back'}</h1>
          <p>{isSignup ? 'Explore plants and gardening services with GreenNest.' : 'Visit your GreenNest account.'}</p>
          <div className="account-tabs">
            <a href="#/login" aria-current={!isSignup ? 'page' : undefined}>Login</a>
            <a href="#/signup" aria-current={isSignup ? 'page' : undefined}>Sign up</a>
          </div>
          <form className="account-form" onSubmit={e => { e.preventDefault(); setPreviewShown(true) }}>
            {isSignup && <><label htmlFor="account-name">Full name</label><input id="account-name" placeholder="Your name" required /></>}
            <label htmlFor="account-email">Email address</label>
            <input id="account-email" type="email" placeholder="you@example.com" required />
            <label htmlFor="account-password">Password</label>
            <input id="account-password" type="password" placeholder="Enter a sample password" required />
            <button className="primary-button" type="submit">{isSignup ? 'Preview sign up' : 'Preview login'} <Icon name="arrow" size={18} /></button>
          </form>
          <p className="account-note">Screen preview only. Use sample details. No account is created and no information is sent.</p>
          {previewShown && <p className="account-message" role="status">Preview complete. Account functionality is not connected yet.</p>}
        </div>
      </div>
    </section>
  )
}

function CartPage({ items, quantities, total, onChange, onRemove, onBrowse, onCheckout }) {
  const itemCount = items.reduce((sum, item) => sum + quantities[item.id], 0)
  return (
    <section className="page-width cart-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="#top">Home</a><span>/</span><span aria-current="page">Shopping cart</span>
      </nav>
      <div className="cart-page-heading">
        <div><div className="eyebrow"><span className="eyebrow-line"></span> YOUR GREENNEST SPACE</div><h1>Shopping cart</h1></div>
        <span className="cart-item-count">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
      </div>
      {items.length ? <div className="cart-page-layout">
        <div className="cart-products">
          {items.map(item => <article className="cart-product" key={item.id}>
            <a className="cart-product-image" href={`#/product/${item.id}`}><img src={item.image} alt={item.name} /></a>
            <div className="cart-product-info">
              <small>{item.category}</small>
              <h2><a href={`#/product/${item.id}`}>{item.name}</a></h2>
              <p>₹{item.price} each</p>
              <div className="cart-product-actions">
                <div className="quantity detail-quantity">
                  <button aria-label={`Decrease ${item.name} quantity`} onClick={() => onChange(item.id, -1)}>−</button>
                  <span aria-live="polite">{quantities[item.id]}</span>
                  <button aria-label={`Increase ${item.name} quantity`} onClick={() => onChange(item.id, 1)}>+</button>
                </div>
                <button className="remove-item" onClick={() => onRemove(item.id)}>Remove</button>
              </div>
            </div>
            <strong className="cart-line-total">₹{item.price * quantities[item.id]}</strong>
          </article>)}
          <button className="text-button continue-shopping" onClick={onBrowse}>← Continue shopping</button>
        </div>
        <aside className="cart-summary">
          <h2>Order summary</h2>
          <div className="summary-row"><span>Subtotal</span><strong>₹{total}</strong></div>
          <div className="summary-row"><span>Delivery</span><span>At checkout</span></div>
          <div className="summary-total"><span>Total before delivery</span><strong>₹{total}</strong></div>
          <button className="primary-button" onClick={onCheckout}>Continue to checkout <Icon name="arrow" size={18} /></button>
          <p>Delivery charges will be shown at checkout.</p>
        </aside>
      </div> : <div className="cart-empty">
        <span className="category-icon"><Icon name="bag" size={28} /></span>
        <h2>Your cart is empty</h2>
        <p>Explore plants and gardening essentials to get started.</p>
        <button className="primary-button" onClick={onBrowse}>Explore products <Icon name="arrow" size={18} /></button>
      </div>}
    </section>
  )
}

// Checkout is a local preview. Delivery details stay in this screen's memory.
function CheckoutPage({ items, quantities, total, onPlace, onBrowse }) {
  const [step, setStep] = useState('delivery')
  const [delivery, setDelivery] = useState({ name: '', phone: '', address: '', city: '', state: '', pin: '' })
  const [order, setOrder] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setDelivery(previous => ({ ...previous, [name]: value }))
  }

  async function placeDemoOrder() {
    if (saving) return
    setSaving(true)
    const saved = await onPlace()
    setSaving(false)
    if (!saved) { setError('Could not save the demo order. Check your cart and try again.'); return }
    setOrder({ total, count: items.reduce((sum, item) => sum + quantities[item.id], 0), saved })
    setStep('complete')
    setDelivery({ name: '', phone: '', address: '', city: '', state: '', pin: '' })
    window.scrollTo(0, 0)
  }

  if (step === 'complete' && order) return (
    <section className="page-width checkout-page">
      <div className="cart-empty checkout-complete">
        <span className="category-icon"><Icon name="leaf" size={28} /></span>
        <div className="eyebrow">GREENNEST CHECKOUT</div>
        <h1>Demo order complete</h1>
        <p>Your preview included {order.count} {order.count === 1 ? 'item' : 'items'} for ₹{order.total}.</p>
        <p>The demo order was saved to the local database. No payment was submitted.</p>
        {order.saved ? <a className="primary-button" href="#/activity/orders">View my orders <Icon name="arrow" size={18} /></a>
          : <p>This demo order could not be saved.</p>}
        <button className="primary-button" onClick={onBrowse}>Continue shopping <Icon name="arrow" size={18} /></button>
      </div>
    </section>
  )

  if (!items.length) return (
    <section className="page-width checkout-page">
      <div className="cart-empty"><h1>Your cart is empty</h1><p>Add a product before opening checkout.</p>
        <button className="primary-button" onClick={onBrowse}>Explore products <Icon name="arrow" size={18} /></button>
      </div>
    </section>
  )

  return (
    <section className="page-width checkout-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="#top">Home</a><span>/</span><a href="#/cart">Shopping cart</a><span>/</span><span aria-current="page">Checkout</span>
      </nav>
      <div className="cart-page-heading"><div>
        <div className="eyebrow"><span className="eyebrow-line"></span> GREENNEST CHECKOUT</div>
        <h1>Checkout</h1>
      </div></div>
      <div className="checkout-steps" aria-label="Checkout progress">
        <span className={step === 'delivery' ? 'current' : ''}>1. Delivery</span>
        <span className={step === 'review' ? 'current' : ''}>2. Review</span>
      </div>
      <div className="checkout-layout">
        <div className="checkout-panel">
          {step === 'delivery' ? <>
            <h2>Delivery details</h2>
            <p className="checkout-muted">Enter sample details to preview the checkout flow.</p>
            <form className="checkout-form" onSubmit={event => { event.preventDefault(); setStep('review'); window.scrollTo(0, 0) }}>
              <label>Full name<input name="name" value={delivery.name} onChange={updateField} placeholder="Your name" required /></label>
              <label>Phone number<input name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" title="Enter 10 digits" value={delivery.phone} onChange={updateField} placeholder="10-digit number" required /></label>
              <label className="full-field">Street address<input name="address" value={delivery.address} onChange={updateField} placeholder="House number and street" required /></label>
              <label>City<input name="city" value={delivery.city} onChange={updateField} placeholder="City" required /></label>
              <label>State<input name="state" value={delivery.state} onChange={updateField} placeholder="State" required /></label>
              <label>PIN code<input name="pin" inputMode="numeric" pattern="[0-9]{6}" title="Enter 6 digits" value={delivery.pin} onChange={updateField} placeholder="6-digit PIN" required /></label>
              <div className="full-field"><h3>Payment method</h3><p className="payment-option">Cash on delivery · Demo</p></div>
              <div className="full-field checkout-actions"><a className="text-button" href="#/cart">← Back to cart</a><button className="primary-button" type="submit">Review order <Icon name="arrow" size={18} /></button></div>
            </form>
          </> : <>
            <h2>Review your order</h2>
            <p className="checkout-muted">Check the delivery details before completing the demo.</p>
            <div className="review-address"><strong>{delivery.name}</strong><p>{delivery.address}, {delivery.city}, {delivery.state} {delivery.pin}</p><p>Phone: {delivery.phone}</p><p>Cash on delivery · Demo</p></div>
            <div className="checkout-actions"><button className="text-button" onClick={() => setStep('delivery')}>← Edit details</button>
              <button className="primary-button" disabled={saving} onClick={placeDemoOrder}>{saving ? 'Saving…' : 'Place demo order'} <Icon name="arrow" size={18} /></button></div>
          </>}
          {error && <p role="alert">{error}</p>}
          <p className="checkout-disclaimer">Demo only. Delivery details stay on this screen. The order items are saved to the local database without payment.</p>
        </div>
        <aside className="cart-summary checkout-summary">
          <h2>Order summary</h2>
          {items.map(item => <div className="checkout-item" key={item.id}>
            <img src={item.image} alt="" loading="lazy" /><span><strong>{item.name}</strong><small>Qty {quantities[item.id]}</small></span>
            <b>₹{item.price * quantities[item.id]}</b>
          </div>)}
          <div className="summary-row"><span>Subtotal</span><strong>₹{total}</strong></div>
          <div className="summary-row"><span>Delivery</span><span>To be confirmed</span></div>
        </aside>
      </div>
    </section>
  )
}

function BookingPage({ serviceList, vendorData, gardenerList, bookings, onConfirm, city }) {
  const [serviceName, setServiceName] = useState(serviceList[0].name)
  const [gardenerId, setGardenerId] = useState(gardenerList[0]?.id || '')
  const [date, setDate] = useState(tomorrow)
  const [time, setTime] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const service = serviceList.find(item => item.name === serviceName)
  const availableGardeners = gardenerList.filter(item => item.services.includes(serviceName))
  const gardener = availableGardeners.find(item => item.id === gardenerId) || availableGardeners[0]
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  const settings = serviceSettingsFor(vendorData, gardener?.id, serviceName)
  const availableTimes = (settings.times || bookingTimes).filter(slot =>
    (date > localDate(now) || (date === localDate(now) && slot > String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'))) &&
    gardener && !bookings.some(b => (b.providerId ? b.providerId === gardener.id : b.gardener === gardener.name) &&
      b.date === date && b.time === slot && b.status !== 'Rejected'))

  async function confirmBooking(event) {
    event.preventDefault()
    if (saving || !date || !availableTimes.includes(time) || date < localDate(new Date())) return
    setSaving(true)
    setError('')
    const booking = await onConfirm({ service: service.name, gardenerId: gardener.id, city, date, time })
    setSaving(false)
    if (!booking) { setError('Could not save the booking. Choose another time or try again.'); setTime(''); return }
    setConfirmation(booking)
    window.scrollTo(0, 0)
  }

  if (confirmation) return (
    <section className="page-width booking-page">
      <div className="cart-empty booking-complete">
        <span className="category-icon"><Icon name="calendar" size={28} /></span>
        <h1>Demo booking confirmed</h1>
        <p>{confirmation.service} with {confirmation.gardener}</p>
        <p>{readableDate(confirmation.date)} at {readableTime(confirmation.time)}</p>
        <p>No request was sent to a real gardener.</p>
        <a className="primary-button" href="#/activity/bookings">View my bookings <Icon name="arrow" size={18} /></a>
        <a className="primary-button" href="#top">Back to home <Icon name="arrow" size={18} /></a>
        <button className="text-button" onClick={() => { setConfirmation(null); setTime('') }}>Book another demo</button>
      </div>
    </section>
  )

  return (
    <section className="page-width booking-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="#top">Home</a><span>/</span><a href="#services">Gardening services</a><span>/</span><span aria-current="page">Book a gardener</span>
      </nav>
      <div className="cart-page-heading"><div>
        <div className="eyebrow"><span className="eyebrow-line"></span> GARDENING SERVICES</div>
        <h1>Book a gardener</h1>
      </div></div>
      <form className="booking-layout" onSubmit={confirmBooking}>
        <div className="booking-fields">
          <section className="booking-panel">
            <h2>1. Choose a service</h2>
            <div className="booking-options">{serviceList.map(item => <label className={serviceName === item.name ? 'booking-option selected' : 'booking-option'} key={item.name}>
              <input type="radio" name="booking-service" checked={serviceName === item.name} onChange={() => { setServiceName(item.name); setGardenerId(gardenerList.find(g => g.services.includes(item.name))?.id || ''); setTime('') }} />
              <span><strong>{item.name}</strong><small>{item.description} · {item.duration}</small></span><b>₹{item.price}</b>
            </label>)}</div>
          </section>
          <section className="booking-panel">
            <h2>2. Choose a gardener</h2>
            <div className="gardener-options">{availableGardeners.map(item => <label className={gardener?.id === item.id ? 'gardener-option selected' : 'gardener-option'} key={item.id}>
              <span className="gardener-avatar">{item.initials}</span>
              <span><strong>{item.name}</strong><small>{item.specialty}</small></span>
              <input type="radio" name="gardener" checked={gardener?.id === item.id} onChange={() => { setGardenerId(item.id); setTime('') }} />
            </label>)}</div>
            {!availableGardeners.length && <p className="checkout-muted">No gardeners offer this service in {city}. Choose another service or city.</p>}
            <p className="checkout-muted">Sample gardener profiles for {city}.</p>
          </section>
          <section className="booking-panel">
            <h2>3. Pick a date and time</h2>
            <label className="booking-date">Date<input type="date" min={localDate(now)} value={date} required onChange={e => { setDate(e.target.value); setTime('') }} /></label>
            <div className="booking-times" role="group" aria-label="Available time slots">
              {availableTimes.map(slot => <label className={time === slot ? 'time-option selected' : 'time-option'} key={slot}>
                <input type="radio" name="booking-time" value={slot} checked={time === slot} required onChange={() => setTime(slot)} />{readableTime(slot)}
              </label>)}
            </div>
            {!availableTimes.length && <p className="checkout-muted">Choose a later date to see sample time slots.</p>}
          </section>
        </div>
        <aside className="cart-summary booking-summary">
          <h2>Booking summary</h2>
          <div className="summary-row"><span>Service</span><strong>{service.name}</strong></div>
          <div className="summary-row"><span>Gardener</span><strong>{gardener?.name || 'No gardener available'}</strong></div>
          <div className="summary-row"><span>Date</span><strong>{date ? readableDate(date) : 'Choose a date'}</strong></div>
          <div className="summary-row"><span>Time</span><strong>{time ? readableTime(time) : 'Choose a time'}</strong></div>
          <div className="summary-total"><span>Demo price</span><strong>₹{settings.price ?? service.price}</strong></div>
          <button className="primary-button" type="submit" disabled={saving || !gardener || !date || !time || !availableTimes.includes(time)}>{saving ? 'Saving…' : 'Confirm demo booking'} <Icon name="arrow" size={18} /></button>
          {error && <p role="alert">{error}</p>}
          <p>Demo booking saved locally in the shared database. No payment is sent.</p>
        </aside>
      </form>
    </section>
  )
}

function readActivityIds() {
  try { return JSON.parse(localStorage.getItem('greennest-activity-ids') || '{"orders":[],"bookings":[]}') }
  catch { return { orders: [], bookings: [] } }
}

function ActivityPage({ tab, onBrowse, orders, bookings, updates, readUpdates, onMarkRead }) {
  const showOrders = tab === 'orders'

  return (
    <section className="page-width activity-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="#top">Home</a><span>/</span><span aria-current="page">My activity</span>
      </nav>
      <div className="cart-page-heading"><div>
        <div className="eyebrow"><span className="eyebrow-line"></span> YOUR GREENNEST SPACE</div>
        <h1>My orders & bookings</h1>
      </div></div>
      <nav className="activity-tabs" aria-label="Activity sections">
        <a href="#/activity/orders" aria-current={showOrders ? 'page' : undefined}>Orders <b>{orders.length}</b></a>
        <a href="#/activity/bookings" aria-current={tab === 'bookings' ? 'page' : undefined}>Bookings <b>{bookings.length}</b></a>
        <a href="#/activity/updates" aria-current={tab === 'updates' ? 'page' : undefined}>Updates <b>{updates.filter(item => !readUpdates.includes(String(item.id))).length}</b></a>
      </nav>
      <p className="activity-note">Activity from this browser is shown here. Records are stored in the local database and are not linked to an account.</p>
      {tab === 'updates' ? <CustomerUpdates updates={updates} readIds={readUpdates} onMarkRead={onMarkRead} /> : showOrders ? orders.length ? <div className="activity-list">
        {[...orders].reverse().map(order => <article className="activity-card" key={order.id}>
          <div className="activity-card-heading"><div><small>DEMO ORDER</small><h2>Order #{order.id}</h2></div><span className="activity-status">Demo · {order.status || 'Pending'}</span></div>
          <p>{new Date(order.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
          <details><summary>View order details</summary>
            <div className="activity-items">{order.items.map(item => <div className="summary-row" key={item.id}>
              <span>{item.name} · Qty {item.quantity}</span><strong>₹{item.price * item.quantity}</strong>
            </div>)}</div>
          </details>
          <div className="summary-total"><span>Subtotal</span><strong>₹{order.total}</strong></div>
        </article>)}
      </div> : <div className="cart-empty"><span className="category-icon"><Icon name="bag" size={28} /></span>
        <h2>No orders yet</h2><p>Complete a demo checkout to see it here.</p>
        <button className="primary-button" onClick={onBrowse}>Explore products <Icon name="arrow" size={18} /></button>
      </div> : bookings.length ? <div className="activity-list">
        {[...bookings].reverse().map(booking => <article className="activity-card" key={booking.id}>
          <div className="activity-card-heading"><div><small>DEMO BOOKING</small><h2>{booking.service}</h2></div><span className="activity-status">Demo · {booking.status || 'Pending'}</span></div>
          <div className="summary-row"><span>Gardener</span><strong>{booking.gardener}</strong></div>
          <div className="summary-row"><span>Date</span><strong>{readableDate(booking.date)}</strong></div>
          <div className="summary-row"><span>Time</span><strong>{readableTime(booking.time)}</strong></div>
          <div className="summary-total"><span>Demo price</span><strong>₹{booking.price}</strong></div>
        </article>)}
      </div> : <div className="cart-empty"><span className="category-icon"><Icon name="calendar" size={28} /></span>
        <h2>No bookings yet</h2><p>Confirm a demo gardening booking to see it here.</p>
        <a className="primary-button" href="#/booking">Book a gardener <Icon name="arrow" size={18} /></a>
      </div>}
    </section>
  )
}

const listingImages = { plant: monstera, rubber, zebra, tools, flowers }
function makeCatalog(data) {
  const added = data.listings.map(item => ({ ...item, image: listingImages[item.imageKey] || monstera }))
  return [...seedProducts, ...added].map(item => ({ stock: 20, ...item, ...data.updates[item.id] }))
}

function App() {
  const [snapshot, setSnapshot] = useState(null)
  const [connection, setConnection] = useState('loading')
  const accept = useCallback(next => {
    setSnapshot(previous => !previous || next.revision >= previous.revision ? next : previous)
    setConnection('online')
  }, [])
  const refresh = useCallback(async () => {
    try { accept(await getState()) } catch { setConnection('offline') }
  }, [accept])
  useEffect(() => {
    const initial = setTimeout(refresh, 0)
    const timer = setInterval(refresh, 5000)
    window.addEventListener('focus', refresh)
    return () => { clearTimeout(initial); clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [refresh])
  const act = useCallback(async (type, payload) => {
    try {
      const next = await sendAction(type, payload)
      accept(next)
      return next
    } catch (error) {
      await refresh()
      throw error
    }
  }, [accept, refresh])
  if (!snapshot) return <main className="page-width cart-empty">
    <h1>GreenNest</h1><p>{connection === 'offline' ? 'Cannot connect to the local database. Check that the development server is running.' : 'Loading the local database…'}</p>
    {connection === 'offline' && <button className="primary-button" onClick={refresh}>Try again</button>}
  </main>
  return <GreenNest snapshot={snapshot} act={act} connection={connection} />
}

function GreenNest({ snapshot, act, connection }) {
  const [hash, setHash] = useState(window.location.hash)
  const vendorData = snapshot.vendor
  const adminData = snapshot.admin
  const [activityIds, setActivityIds] = useState(readActivityIds)
  const [readUpdates, setReadUpdates] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('greennest-read-updates') || '[]')
      return Array.isArray(ids) ? ids.map(String) : []
    } catch { return [] }
  })
  const updates = customerUpdates(snapshot.notifications || [], activityIds)
  const unreadCount = updates.filter(item => !readUpdates.includes(String(item.id))).length
  function markRead(ids) {
    setReadUpdates(previous => [...new Set([...previous, ...ids.map(String)])])
  }
  function remember(type, id) {
    setActivityIds(previous => {
      const next = { ...previous, [type]: [...(previous[type] || []), id] }
      return next
    })
  }
  const categories = [...seedCategories, ...adminData.customCategories]
  const activeCategories = categories.filter(item => !adminData.hiddenCategories.includes(item.name))
  const providers = marketProviders(adminData.applications)
  const allGardeners = marketGardeners(adminData.applications)
  const [city, setCity] = useState(() => {
    try {
      const saved = localStorage.getItem('greennest-city')
      return cities.includes(saved) ? saved : defaultCity
    } catch { return defaultCity }
  })
  const gardenerList = allGardeners.filter(item => item.city === city)
  const products = makeCatalog(vendorData)
  const visibleProducts = products.filter(item => !adminData.hiddenProducts.includes(item.id) && !adminData.hiddenCategories.includes(item.category))
  const serviceList = services
  const cityProducts = visibleProducts.filter(item => productCity(item, providers) === city)
  const productId = Number(hash.match(/^#\/product\/(\d+)$/)?.[1])
  const selectedProduct = visibleProducts.find(product => product.id === productId)
  const unavailableProduct = /^#\/product\/\d+$/.test(hash) && !selectedProduct
  const accountMode = hash === '#/login' ? 'login' : hash === '#/signup' ? 'signup' : ''
  const cartPage = hash === '#/cart'
  const checkoutPage = hash === '#/checkout'
  const bookingPage = hash === '#/booking'
  const vendorPage = hash === '#/vendor'
  const adminPage = hash === '#/admin'
  const profilePage = hash === '#/profile'
  const wishlistPage = hash === '#/wishlist'
  const applicationPage = hash === '#/partner-application'
  const activityTab = hash === '#/activity/updates' ? 'updates' : hash === '#/activity/bookings' ? 'bookings' :
    hash === '#/activity/orders' || hash === '#/activity' ? 'orders' : ''
  const [category, setCategory] = useState('All plants')
  const [query, setQuery] = useState('')
  const [searchDraft, setSearchDraft] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [filters, setFilters] = useState(defaultFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [panel, setPanel] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('greennest-cart') || '{}') } catch { return {} }
  })
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('greennest-wishlist') || '[]')
      return Array.isArray(saved) ? [...new Set(saved.filter(Number.isInteger))] : []
    } catch { return [] }
  })
  function toggleWish(id) {
    setSavedIds(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id])
  }
  const [notice, setNotice] = useState('')
  const cartCount = Object.values(cart).reduce((sum, n) => sum + n, 0)
  const cartItems = products.filter(p => cart[p.id])
  const total = cartItems.reduce((sum, p) => sum + p.price * cart[p.id], 0)
  const stockIssues = cartItems.some(item => cart[item.id] > item.stock || !visibleProducts.some(p => p.id === item.id) || productCity(item, providers) !== city)
  const filtersActive = hasActiveFilters(filters)
  const filtered = selectProducts(cityProducts, { category, query, filters, reviews: snapshot.reviews || [] })
  const visible = showAll || category !== 'All plants' || query || filtersActive ? filtered : filtered.slice(0, 4)

  function resetFilters() {
    setFilters(defaultFilters)
    setCategory('All plants')
    setShowAll(true)
  }
  function changeFilters(next) {
    setFilters(next)
    setShowAll(true)
  }

  useEffect(() => {
    const updateHash = () => { setHash(window.location.hash); setPanel(''); setMenuOpen(false) }
    window.addEventListener('hashchange', updateHash)
    return () => window.removeEventListener('hashchange', updateHash)
  }, [])
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (hash.startsWith('#/')) window.scrollTo(0, 0)
      else if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    })
    return () => cancelAnimationFrame(frame)
  }, [hash])
  useEffect(() => {
    try { localStorage.setItem('greennest-city', city) } catch { /* City remains in memory. */ }
  }, [city])
  useEffect(() => {
    try { localStorage.setItem('greennest-read-updates', JSON.stringify(readUpdates)) } catch { /* Read state remains in memory. */ }
  }, [readUpdates])
  useEffect(() => {
    try { localStorage.setItem('greennest-wishlist', JSON.stringify(savedIds)) } catch { /* Favorites remain in memory. */ }
  }, [savedIds])
  useEffect(() => {
    try { localStorage.setItem('greennest-activity-ids', JSON.stringify(activityIds)) } catch { /* IDs remain in memory. */ }
  }, [activityIds])
  useEffect(() => {
    try { localStorage.setItem('greennest-cart', JSON.stringify(cart)) } catch { /* Cart remains in memory. */ }
  }, [cart])
  useEffect(() => {
    const syncLocal = event => {
      if (event.key === 'greennest-city' && cities.includes(event.newValue)) setCity(event.newValue)
      if (event.key === 'greennest-read-updates') {
        try {
          const ids = JSON.parse(event.newValue || '[]')
          if (Array.isArray(ids)) setReadUpdates(ids.map(String))
        } catch { /* Keep the current read state. */ }
      }
      if (event.key === 'greennest-wishlist') {
        try {
          const saved = JSON.parse(event.newValue || '[]')
          if (Array.isArray(saved)) setSavedIds([...new Set(saved.filter(Number.isInteger))])
        } catch { /* Keep the current favorites. */ }
      }
      if (event.key === 'greennest-activity-ids') setActivityIds(readActivityIds())
      if (event.key === 'greennest-cart') {
        try { setCart(JSON.parse(event.newValue || '{}')) } catch { /* Keep the current cart. */ }
      }
    }
    window.addEventListener('storage', syncLocal)
    return () => window.removeEventListener('storage', syncLocal)
  }, [])
  useEffect(() => {
    if (!menuOpen) return
    const closeMenu = event => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', closeMenu)
    return () => window.removeEventListener('keydown', closeMenu)
  }, [menuOpen])
  useEffect(() => {
    if (!panel) return
    const close = e => { if (e.key === 'Escape') setPanel('') }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [panel])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2200)
    return () => clearTimeout(timer)
  }, [notice])

  async function runAction(type, payload) {
    try { return await act(type, payload) }
    catch (error) { setNotice(error.message || 'Could not connect to the database.'); return null }
  }
  async function saveAdmin(data) {
    return Boolean(await runAction('admin.save', { base: adminData, data }))
  }
  async function saveVendor(data) {
    return Boolean(await runAction('vendor.save', { base: vendorData, data }))
  }
  function updateRecord(type, id, status, providerId) {
    return runAction(type === 'order' && providerId ? 'order.vendorStatus' : type + '.status', { id, status, providerId })
  }
  async function submitApplication(form) {
    const next = await runAction('application.create', form)
    return next?.admin.applications.at(-1)?.id || null
  }
  async function resubmitApplication(id, details) {
    return Boolean(await runAction('application.resubmit', { id, details }))
  }
  async function reviewApplication(payload) {
    return Boolean(await runAction('application.review', payload))
  }
  async function saveReview(payload) {
    return Boolean(await runAction('review.create', payload))
  }
  async function completeDemoOrder() {
    const next = await runAction('order.create', {
      items: cartItems.map(item => ({ id: item.id, quantity: cart[item.id] })),
    })
    if (!next) return false
    remember('orders', next.orders.at(-1).id)
    setCart({})
    return true
  }
  async function completeBooking(payload) {
    const next = await runAction('booking.create', payload)
    if (!next) return null
    const booking = next.bookings.at(-1)
    remember('bookings', booking.id)
    return booking
  }

  function changeQuantity(id, amount) {
    setCart(previous => {
      const stock = products.find(item => item.id === id)?.stock ?? 0
      const count = (previous[id] || 0) + amount
      const next = { ...previous, [id]: amount > 0 ? Math.min(count, stock) : count }
      if (next[id] <= 0) delete next[id]
      return next
    })
  }
  function addToCart(product, quantity = 1) {
    if (productCity(product, providers) !== city) {
      setNotice('Switch to ' + productCity(product, providers) + ' to add this product.')
      return
    }
    if (cartItems.some(item => productCity(item, providers) !== city)) {
      setNotice('Your cart contains products from another city. Update the cart first.')
      return
    }
    if ((cart[product.id] || 0) + quantity > product.stock) {
      setNotice('Only ' + product.stock + ' available for ' + product.name)
      return
    }
    changeQuantity(product.id, quantity)
    setNotice(product.name + ' added to cart')
  }
  function browse(nextCategory = 'All plants') {
    setFilters(defaultFilters)
    setFiltersOpen(false)
    setCategory(nextCategory)
    setQuery('')
    setShowAll(nextCategory === 'All plants')
    setPanel('')
    setMenuOpen(false)
    if (selectedProduct || unavailableProduct || accountMode || cartPage || checkoutPage || bookingPage || activityTab || vendorPage || adminPage || profilePage || wishlistPage || applicationPage) window.location.hash = 'collection'
    else document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })
  }
  function goTo(id) {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  function searchProducts(e) {
    e.preventDefault()
    setFilters(defaultFilters)
    setFiltersOpen(false)
    setCategory('All plants')
    setQuery(searchDraft)
    setShowAll(true)
    setPanel('')
    if (selectedProduct || unavailableProduct || accountMode || cartPage || checkoutPage || bookingPage || activityTab || vendorPage || adminPage || profilePage || wishlistPage || applicationPage) window.location.hash = 'collection'
    else document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })
  }
  function openBooking() {
    window.location.hash = '/booking'
    setMenuOpen(false)
  }

  return (
    <>
      <a className="skip-link" href="#top" onClick={event => {
        event.preventDefault()
        document.getElementById('top')?.focus()
        document.getElementById('top')?.scrollIntoView()
      }}>Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="GreenNest home" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><Icon name="logo" size={30} /></span>
            <span>GreenNest<span className="brand-dot">.</span></span>
          </a>
          <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
            <a href="#categories" onClick={() => setMenuOpen(false)}>Explore plants</a>
            <a href="#services" onClick={() => setMenuOpen(false)}>Gardening services</a>
            <button onClick={() => { setPanel('care'); setMenuOpen(false) }}>Plant care</button>
            <a href="#/activity/orders" onClick={() => setMenuOpen(false)}>My activity</a>
            <a href="#/activity/updates" onClick={() => setMenuOpen(false)}>Updates {unreadCount > 0 && <span className="update-count" aria-label={unreadCount + ' unread updates'}>{unreadCount}</span>}</a>
            <a href="#/profile" onClick={() => setMenuOpen(false)}>Profile preview</a>
          </nav>
          <div className="header-actions">
            <a className="account-link" href="#/login" aria-label="Login or sign up"><Icon name="user" size={19} /><span>Login</span></a>
            <button className="icon-button" aria-label="Search products" onClick={() => { setSearchDraft(query); setPanel('search') }}><Icon name="search" /></button>
            <a className="icon-button" href="#/wishlist" aria-label={`Wishlist, ${savedIds.length} saved products`} title="Wishlist"><HeartIcon /></a>
            <a className="cart-button" aria-label={`Cart, ${cartCount} items`} href="#/cart">
              <Icon name="bag" size={20} /><span>Cart</span><b>{cartCount}</b>
            </a>
            <button className="icon-button menu-button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu" /></button>
          </div>
        </div>
      </header>

      {!vendorPage && !adminPage && !applicationPage && <CitySelector city={city} onChange={setCity} />}
      {connection === 'offline' && <p className="toast" role="status">Database connection lost. Reconnecting…</p>}
      <main id="top" tabIndex={-1}>
        <Suspense fallback={<p className="page-width" role="status">Loading page…</p>}>
        {applicationPage ? <PartnerApplication city={city} services={services} applications={adminData.applications} onSubmit={submitApplication} onResubmit={resubmitApplication} /> : unavailableProduct ? <section className="page-width cart-empty"><h1>Product unavailable</h1>
          <p>This product is no longer in the collection.</p><button className="primary-button" onClick={() => browse()}>Explore products</button>
        </section> : wishlistPage ? <Wishlist products={visibleProducts} savedIds={savedIds} onToggle={toggleWish} onAdd={addToCart} onBrowse={() => browse()} /> :
          profilePage ? <ProfilePreview /> : adminPage ? <AdminDashboard data={adminData} onSave={saveAdmin} onReviewApplication={reviewApplication} categories={categories} products={products}
          orders={snapshot.orders} bookings={snapshot.bookings}
          onUpdateOrder={(id, status) => updateRecord('order', id, status)}
          onUpdateBooking={(id, status) => updateRecord('booking', id, status)} /> :
          vendorPage ? <VendorDashboard products={products} categories={categories} services={serviceList} providers={providers}
          bookingTimes={bookingTimes} vendorData={vendorData} onSaveVendor={saveVendor}
          orders={snapshot.orders} bookings={snapshot.bookings}
          onUpdateOrder={(id, status, providerId) => updateRecord('order', id, status, providerId)}
          onUpdateBooking={(id, status) => updateRecord('booking', id, status)} /> :
          activityTab ? <ActivityPage tab={activityTab} onBrowse={() => browse()} updates={updates} readUpdates={readUpdates} onMarkRead={markRead}
            orders={snapshot.orders.filter(item => activityIds.orders?.includes(item.id))}
            bookings={snapshot.bookings.filter(item => activityIds.bookings?.includes(item.id))} /> : bookingPage ? <BookingPage key={city} serviceList={serviceList} vendorData={vendorData} gardenerList={gardenerList} bookings={snapshot.bookings} onConfirm={completeBooking} city={city} /> : checkoutPage && stockIssues ? <section className="page-width cart-empty">
            <h1>Update your cart</h1><p>A product is unavailable, exceeds stock, or belongs to another city.</p>
            <a className="primary-button" href="#/cart">Back to cart</a></section> :
          checkoutPage ? <CheckoutPage items={cartItems} quantities={cart} total={total}
          onPlace={completeDemoOrder} onBrowse={() => browse()} /> : cartPage ? <CartPage items={cartItems} quantities={cart} total={total}
          onChange={changeQuantity} onRemove={id => changeQuantity(id, -cart[id])}
          onBrowse={() => browse()} onCheckout={() => {
            if (stockIssues) setNotice('An item is unavailable or exceeds stock. Update your cart before checkout.')
            else window.location.hash = '/checkout'
          }} /> : accountMode ? <AccountPreview key={accountMode} mode={accountMode} /> : selectedProduct ? <ProductDetails key={selectedProduct.id} product={selectedProduct} catalog={cityProducts} onAdd={addToCart}
            productLocation={productCity(selectedProduct, providers)} providerName={providers.find(p => p.id === productProviderId(selectedProduct))?.name || 'GreenNest Nursery'} city={city} onCity={setCity} saved={savedIds.includes(selectedProduct.id)} onToggle={toggleWish}
            reviews={(snapshot.reviews || []).filter(review => review.productId === selectedProduct.id)} onReview={saveReview} /> : <>
        <section className="hero page-width">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line"></span> THE GREENNEST NURSERY</div>
            <h1>Bring nature<br /><em>home.</em></h1>
            <p>Discover beautiful plants, gardening essentials and local experts to help your green space thrive.</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => browse()}>Explore plants <Icon name="arrow" size={19} /></button>
              <button className="text-button" onClick={openBooking}>Book a gardener <Icon name="arrow" size={17} /></button>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-arch"><img src={hero} alt="Monstera plant in a ceramic pot beside a bright window" fetchPriority="high" /></div>
            <div className="spotlight"><span className="spotlight-icon"><Icon name="leaf" size={21} /></span><span><small>PLANT SPOTLIGHT</small><strong>Monstera</strong></span></div>
          </div>
        </section>

        <section id="categories" className="page-width categories-section">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line"></span> FIND YOUR GREEN</div><h2>Explore by category</h2></div>
          </div>
          <div className="category-grid">
            {activeCategories.map(item => <button key={item.name} className="category-card" onClick={() => browse(item.name)}>
              <span className="category-icon"><Icon name={item.icon} size={32} /></span>
              <span className="category-copy"><strong>{item.name}</strong><small>{item.hint}</small></span>
              <span className="category-arrow"><Icon name="arrow" size={17} /></span>
            </button>)}
          </div>
        </section>

        <section id="collection" className="page-width collection-section">
          <div className="section-heading collection-heading">
            <div><div className="eyebrow"><span className="eyebrow-line"></span> CURATED FOR YOU</div><h2>{query ? 'Search results' : category === 'All plants' ? 'Featured collection' : category}</h2></div>
            <div className="collection-actions">
              <button className="filter-toggle" aria-expanded={filtersOpen} aria-controls="product-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
                Filters & sort {filtersActive ? '· Active' : ''}
              </button>
              {category === 'All plants' && !query && !showAll && !filtersActive
                ? <button className="text-button" onClick={() => setShowAll(true)}>View all products <Icon name="arrow" size={18} /></button>
                : <button className="text-button" onClick={() => { setCategory('All plants'); setQuery(''); setShowAll(false); setFilters(defaultFilters); setFiltersOpen(false) }}>Show featured <Icon name="arrow" size={18} /></button>}
            </div>
          </div>
          {filtersOpen && <ProductFilters filters={filters} category={category} categories={activeCategories}
            onChange={changeFilters} onCategory={value => { setCategory(value); setShowAll(true) }} onClear={resetFilters} />}
          {(filtersOpen || filtersActive || showAll || category !== 'All plants' || query) &&
            <p className="filter-count" role="status">{filtered.length} {filtered.length === 1 ? 'product' : 'products'} found</p>}
          {visible.length ? <div className="product-grid">{visible.map(product =>
            <article className="product-card" key={product.id}>
              <div className="wish-image-wrap">
                <a className="product-image" href={`#/product/${product.id}`} aria-label={`View ${product.name} details`}><img src={product.image} alt={product.name} loading="lazy" />{product.tag && <span className="product-tag">{product.tag}</span>}</a>
                <WishlistButton product={product} saved={savedIds.includes(product.id)} onToggle={toggleWish} />
              </div>
              <div className="product-info"><small>{product.category}</small><h3><a href={`#/product/${product.id}`}>{product.name}</a></h3><p>{product.care}</p><p className="market-product-location">{providers.find(p => p.id === productProviderId(product))?.name || 'GreenNest Nursery'} · {productCity(product, providers)}</p>
                <RatingSummary reviews={(snapshot.reviews || []).filter(review => review.productId === product.id)} />
                <div className="product-bottom"><strong>₹{product.price}</strong><button className="add-button" disabled={!product.stock} onClick={() => addToCart(product)}>{product.stock ? 'Add to cart' : 'Out of stock'}</button></div>
              </div>
            </article>)}</div> : <p className="empty">No products found. Try changing your filters or search.</p>}
        </section>

        <section id="services" className="page-width services-section">
          <div className="service-image"><img src={tools} alt="Gardening tools and potting soil" loading="lazy" /></div>
          <div className="service-copy"><div className="eyebrow"><span className="eyebrow-line"></span> GARDENING SERVICES</div>
            <h2>A helping hand for your garden.</h2>
            <p>Explore home gardening, lawn maintenance and plant care with a local gardener.</p>
            <button className="primary-button" onClick={openBooking}><Icon name="calendar" size={19} /> Book a gardener</button>
          </div>
        </section>
        </>}
        </Suspense>
      </main>
      <footer className="page-width footer"><span>GreenNest · Plants & gardening services</span><a href="#/vendor">Vendor dashboard</a><a href="#/admin">Admin dashboard</a><a href="#/partner-application">Partner application</a><button className="text-button" onClick={() => goTo('top')}>Back to top ↑</button></footer>

      {notice && <div className="toast" role="status">{notice}</div>}
      {panel && <div className="overlay" onMouseDown={() => setPanel('')}>
        <section className="dialog" role="dialog" aria-modal="true" aria-label={panel} onMouseDown={e => e.stopPropagation()}>
          <button className="icon-button close-button" aria-label="Close dialog" onClick={() => setPanel('')}><Icon name="close" /></button>
          {panel === 'search' && <><h2>Search GreenNest</h2><form onSubmit={searchProducts} className="dialog-form">
            <label htmlFor="search">Product name or category</label>
            <input id="search" autoFocus value={searchDraft} onChange={e => setSearchDraft(e.target.value)} placeholder="Try Monstera or garden tools" />
            <button className="primary-button" type="submit">Search <Icon name="arrow" size={18} /></button>
          </form></>}
          {panel === 'care' && <><h2>Plant care basics</h2><div className="care-tips">
            <p><strong>Light</strong> Check the light needs on each plant card and observe its leaves.</p>
            <p><strong>Water</strong> Feel the soil before watering. Let excess water drain away.</p>
            <p><strong>Healthy growth</strong> Check leaves regularly and rotate your pot for even light.</p>
          </div></>}
        </section>
      </div>}
    </>
  )
}

export default App
