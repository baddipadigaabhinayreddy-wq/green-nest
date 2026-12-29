import { useState } from 'react'
import { productProviderId, serviceSettingsFor } from '../shared/market.js'
import './VendorDashboard.css'
import './MarketLocation.css'

export default function VendorDashboard({
  products: allProducts, categories, services, providers, bookingTimes, vendorData,
  onSaveVendor, onUpdateOrder, onUpdateBooking, orders: allOrders, bookings: allBookings,
}) {
  const [providerId, setProviderId] = useState(providers[0].id)
  const provider = providers.find(item => item.id === providerId) || providers[0]
  const nursery = provider.type === 'Nursery'
  const tabs = nursery ? ['Overview', 'Listings', 'Orders', 'Earnings'] : ['Overview', 'Services', 'Bookings', 'Earnings']
  const [tab, setTab] = useState('Overview')
  const [editing, setEditing] = useState(null)
  const [serviceEdit, setServiceEdit] = useState(null)
  const [message, setMessage] = useState('')
  const [listingDraft, setListingDraft] = useState(null)
  const products = allProducts.filter(item => productProviderId(item) === provider.id)
  const orders = allOrders.map(order => {
    const items = order.items.filter(item => productProviderId(item) === provider.id)
    return { ...order, items, total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      status: order.vendorStatuses?.[provider.id] || order.status }
  }).filter(order => order.items.length)
  const bookings = allBookings.filter(item => item.providerId ? item.providerId === provider.id : item.gardener === provider.name)
  const completedOrders = orders.filter(order => order.status === 'Delivered')
  const completedBookings = bookings.filter(booking => booking.status === 'Completed')
  const orderValue = completedOrders.reduce((sum, order) => sum + order.total, 0)
  const bookingValue = completedBookings.reduce((sum, booking) => sum + booking.price, 0)

  function switchTab(next) {
    setTab(next)
    setEditing(null)
    setListingDraft(null)
    setServiceEdit(null)
    setMessage('')
  }
  function selectProvider(id) {
    setProviderId(id)
    switchTab('Overview')
  }
  async function saveListing(event) {
    event.preventDefault()
    const price = Number(listingDraft.price)
    const stock = Number(listingDraft.stock)
    if (!listingDraft.name.trim() || !listingDraft.care.trim() || price <= 0 || stock < 0) return
    let next
    if (editing === 'new') {
      const listing = { ...listingDraft, id: Date.now(), name: listingDraft.name.trim(), care: listingDraft.care.trim(),
        price, stock, providerId: provider.id, city: provider.city }
      next = { ...vendorData, listings: [...vendorData.listings, listing] }
    } else {
      next = { ...vendorData, updates: { ...vendorData.updates, [editing]: { price, stock } },
        listings: vendorData.listings.map(item => item.id === editing ? { ...item, price, stock } : item) }
    }
    if (!await onSaveVendor(next)) return
    setEditing(null)
    setListingDraft(null)
    setMessage('Listing saved to the local database.')
  }
  function editListing(product) {
    setEditing(product.id)
    setListingDraft({ name: product.name, category: product.category, care: product.care, price: product.price,
      stock: product.stock, imageKey: product.imageKey || 'plant' })
    setMessage('')
  }
  function newListing() {
    setEditing('new')
    setListingDraft({ name: '', category: categories[0].name, care: '', price: '', stock: 0, imageKey: 'plant' })
    setMessage('')
  }
  async function saveService(event) {
    event.preventDefault()
    if (!serviceEdit.times.length || Number(serviceEdit.price) <= 0) return
    const settings = { ...vendorData.providerServices?.[provider.id],
      [serviceEdit.name]: { price: Number(serviceEdit.price), times: serviceEdit.times } }
    const saved = await onSaveVendor({ ...vendorData, providerServices: { ...vendorData.providerServices, [provider.id]: settings } })
    if (!saved) return
    setServiceEdit(null)
    setMessage('Service settings saved to the local database.')
  }

  return <section className="page-width vendor-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="#top">Home</a><span>/</span><span aria-current="page">Vendor dashboard</span></nav>
    <div className="cart-page-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> GREENNEST VENDOR</div><h1>Vendor dashboard</h1></div></div>
    <p className="vendor-note">Choose a sample partner workspace. Changes are shared through the local database.</p>
    <label className="vendor-city-select">Partner workspace
      <select value={provider.id} onChange={event => selectProvider(event.target.value)}>
        {providers.map(item => <option key={item.id} value={item.id}>{item.name} · {item.type} · {item.city}</option>)}
      </select>
    </label>
    <nav className="vendor-tabs" aria-label="Vendor dashboard sections">{tabs.map(item =>
      <button key={item} className={tab === item ? 'active' : ''} onClick={() => switchTab(item)} aria-current={tab === item ? 'page' : undefined}>{item}</button>)}</nav>
    {message && <p className="vendor-message" role="status">{message}</p>}
    {tab === 'Overview' && <>
      <div className="vendor-stats">{(nursery
        ? [['Listings', products.length], ['Pending orders', orders.filter(o => !o.status || o.status === 'Pending').length], ['Delivered value', '₹' + orderValue]]
        : [['Services', provider.services.length], ['Pending bookings', bookings.filter(b => !b.status || b.status === 'Pending').length], ['Completed value', '₹' + bookingValue]])
        .map(([label, value]) => <article className="vendor-stat" key={label}><small>{label}</small><strong>{value}</strong></article>)}</div>
      <div className="vendor-panel"><h2>{provider.name}</h2><p>{provider.type} · {provider.city}</p>
        <div className="vendor-actions">{tabs.slice(1).map(item => <button className="text-button" key={item} onClick={() => switchTab(item)}>View {item} →</button>)}
          <a className="text-button" href="#/partner-application">Apply as a partner →</a></div>
      </div>
    </>}
    {tab === 'Listings' && <div className="vendor-panel">
      <div className="vendor-heading"><h2>Product listings</h2><button className="primary-button" onClick={newListing}>Add listing</button></div>
      {listingDraft && <form className="vendor-form" onSubmit={saveListing}>
        <h3>{editing === 'new' ? 'New listing' : 'Edit ' + listingDraft.name}</h3>
        {editing === 'new' && <>
          <label>Product name<input required value={listingDraft.name} onChange={e => setListingDraft({ ...listingDraft, name: e.target.value })} /></label>
          <label>Category<select value={listingDraft.category} onChange={e => setListingDraft({ ...listingDraft, category: e.target.value })}>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
          <label>Care or use<input required value={listingDraft.care} onChange={e => setListingDraft({ ...listingDraft, care: e.target.value })} /></label>
          <label>Photo<select value={listingDraft.imageKey} onChange={e => setListingDraft({ ...listingDraft, imageKey: e.target.value })}>
            <option value="plant">Monstera</option><option value="rubber">Rubber plant</option><option value="zebra">Succulent</option>
            <option value="tools">Gardening tools</option><option value="flowers">Flowers</option>
          </select></label>
        </>}
        <label>Price (₹)<input type="number" min="1" step="1" required value={listingDraft.price} onChange={e => setListingDraft({ ...listingDraft, price: e.target.value })} /></label>
        <label>Stock<input type="number" min="0" step="1" required value={listingDraft.stock} onChange={e => setListingDraft({ ...listingDraft, stock: e.target.value })} /></label>
        <div className="vendor-actions"><button className="primary-button" type="submit">Save listing</button><button className="text-button" type="button" onClick={() => { setListingDraft(null); setEditing(null) }}>Cancel</button></div>
      </form>}
      {!products.length && <p>No listings yet. Add a product for {provider.city}.</p>}
      <div className="vendor-list">{products.map(product => <article className="vendor-row" key={product.id}>
        <img src={product.image} alt="" loading="lazy" /><div><strong>{product.name}</strong><small>{product.category} · Stock {product.stock}</small></div>
        <b>₹{product.price}</b><button className="text-button" onClick={() => editListing(product)}>Edit</button>
      </article>)}</div>
    </div>}
    {tab === 'Services' && <div className="vendor-panel"><h2>Services & slots</h2>
      {serviceEdit && <form className="vendor-form" onSubmit={saveService}>
        <h3>{serviceEdit.name}</h3>
        <label>Price (₹)<input required type="number" min="1" step="1" value={serviceEdit.price} onChange={e => setServiceEdit({ ...serviceEdit, price: e.target.value })} /></label>
        <fieldset><legend>Available time slots</legend><div className="booking-times">{bookingTimes.map(time => <label className="time-option" key={time}>
          <input type="checkbox" checked={serviceEdit.times.includes(time)} onChange={e => setServiceEdit({ ...serviceEdit, times: e.target.checked
            ? [...serviceEdit.times, time].sort() : serviceEdit.times.filter(t => t !== time) })} />{time}
        </label>)}</div></fieldset>
        <div className="vendor-actions"><button className="primary-button" type="submit" disabled={!serviceEdit.times.length}>Save service</button>
          <button className="text-button" type="button" onClick={() => setServiceEdit(null)}>Cancel</button></div>
      </form>}
      <div className="vendor-list">{services.filter(service => provider.services.includes(service.name)).map(service => {
        const settings = serviceSettingsFor(vendorData, provider.id, service.name)
        return <article className="vendor-row" key={service.name}><div><strong>{service.name}</strong><small>{(settings.times || bookingTimes).join(', ')}</small></div>
          <b>₹{settings.price ?? service.price}</b><button className="text-button" onClick={() => setServiceEdit({
            name: service.name, price: settings.price ?? service.price, times: settings.times || bookingTimes,
          })}>Edit</button></article>
      })}</div>
    </div>}
    {tab === 'Orders' && <div className="vendor-panel"><h2>Customer orders</h2>
      {!orders.length && <p>No demo orders for this nursery yet.</p>}
      <div className="vendor-list">{[...orders].reverse().map(order => <article className="vendor-row" key={order.id}>
        <div><strong>Order #{order.id}</strong><small>{order.items.map(item => item.name + ' × ' + item.quantity).join(', ')}</small></div>
        <b>₹{order.total}</b><select aria-label={'Status for order ' + order.id} value={order.status || 'Pending'} onChange={e => onUpdateOrder(order.id, e.target.value, provider.id)}>
          {['Pending', 'Processing', 'Delivered'].map(status => <option key={status}>{status}</option>)}</select>
      </article>)}</div>
    </div>}
    {tab === 'Bookings' && <div className="vendor-panel"><h2>Service requests</h2>
      {!bookings.length && <p>No demo bookings for this gardener yet.</p>}
      <div className="vendor-list">{[...bookings].reverse().map(booking => <article className="vendor-row" key={booking.id}>
        <div><strong>{booking.service}</strong><small>{booking.gardener} · {booking.date} · {booking.time}</small></div>
        <b>₹{booking.price}</b><select aria-label={'Status for booking ' + booking.id} value={booking.status || 'Pending'} onChange={e => onUpdateBooking(booking.id, e.target.value)}>
          {['Pending', 'Accepted', 'Rejected', 'Completed'].map(status => <option key={status}>{status}</option>)}</select>
      </article>)}</div>
    </div>}
    {tab === 'Earnings' && <div className="vendor-panel"><h2>Earnings report</h2><p>Demo value for {provider.name}.</p>
      <div className="summary-row"><span>Delivered orders</span><strong>₹{orderValue}</strong></div>
      <div className="summary-row"><span>Completed bookings</span><strong>₹{bookingValue}</strong></div>
      <div className="summary-total"><span>Total demo value</span><strong>₹{orderValue + bookingValue}</strong></div>
    </div>}
  </section>
}
