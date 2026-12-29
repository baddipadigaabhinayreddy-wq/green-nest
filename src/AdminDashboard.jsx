import { useState } from 'react'
import PartnerReview from './PartnerReview'
import './AdminDashboard.css'

const tabs = ['Overview', 'Applications', 'Catalog', 'Orders', 'Bookings', 'Complaints', 'Reports']

export default function AdminDashboard({
  data, onSave, onReviewApplication, categories, products, orders, bookings, onUpdateOrder, onUpdateBooking,
}) {
  const [tab, setTab] = useState('Overview')
  const [categoryName, setCategoryName] = useState('')
  const [message, setMessage] = useState('')
  const [complaintText, setComplaintText] = useState('')
  const [addingComplaint, setAddingComplaint] = useState(false)
  const pending = data.applications.filter(item => item.status === 'Pending').length
  const openComplaints = data.complaints.filter(item => item.status !== 'Resolved').length
  const deliveredValue = orders.filter(item => item.status === 'Delivered').reduce((sum, item) => sum + item.total, 0)
  const bookingValue = bookings.filter(item => item.status === 'Completed').reduce((sum, item) => sum + item.price, 0)

  async function save(next, text) {
    const saved = await onSave(next)
    if (saved) setMessage(text)
    else setMessage('Could not save. Check the database connection and try again.')
  }
  function toggleCategory(name) {
    const disabled = data.hiddenCategories.includes(name)
    save({ ...data, hiddenCategories: disabled ? data.hiddenCategories.filter(c => c !== name) : [...data.hiddenCategories, name] }, 'Category visibility updated.')
  }
  function toggleProduct(id) {
    const hidden = data.hiddenProducts.includes(id)
    save({ ...data, hiddenProducts: hidden ? data.hiddenProducts.filter(p => p !== id) : [...data.hiddenProducts, id] }, 'Product visibility updated.')
  }
  function addCategory(event) {
    event.preventDefault()
    const name = categoryName.trim()
    if (!name || categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      setMessage('Enter a unique category name.')
      return
    }
    save({ ...data, customCategories: [...data.customCategories, { name, icon: 'plant', hint: 'Explore this category' }] }, 'Category added.')
    setCategoryName('')
  }
  function addComplaint(event) {
    event.preventDefault()
    if (!complaintText.trim()) return
    const complaint = { id: Date.now(), subject: complaintText.trim(), status: 'Open', date: new Date().toISOString() }
    save({ ...data, complaints: [...data.complaints, complaint] }, 'Demo complaint added.')
    setComplaintText('')
    setAddingComplaint(false)
  }
  function changeTab(next) { setTab(next); setMessage(''); setAddingComplaint(false) }

  return <section className="page-width admin-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="#top">Home</a><span>/</span><span aria-current="page">Admin dashboard</span></nav>
    <div className="cart-page-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> GREENNEST ADMIN</div><h1>Admin dashboard</h1></div></div>
    <p className="admin-note">Local demo workspace. Changes are shared through the local database.</p>
    <nav className="vendor-tabs" aria-label="Admin dashboard sections">{tabs.map(item =>
      <button className={tab === item ? 'active' : ''} key={item} onClick={() => changeTab(item)} aria-current={tab === item ? 'page' : undefined}>{item}</button>
    )}</nav>
    {message && <p role="status" className="vendor-message">{message}</p>}
    {tab === 'Overview' && <>
      <div className="vendor-stats">{[['Pending applications', pending], ['Orders', orders.length], ['Bookings', bookings.length], ['Open complaints', openComplaints]].map(([label, value]) =>
        <article className="vendor-stat" key={label}><small>{label}</small><strong>{value}</strong></article>)}</div>
      <div className="vendor-panel"><h2>Platform overview</h2><p>Review applications, manage catalog visibility and monitor demo activity.</p>
        <div className="vendor-actions">{tabs.slice(1).map(item => <button className="text-button" key={item} onClick={() => changeTab(item)}>{item} →</button>)}</div>
      </div>
    </>}
    {tab === 'Applications' && <PartnerReview applications={data.applications} onReview={onReviewApplication} />}
    {tab === 'Catalog' && <>
      <div className="vendor-panel"><h2>Categories</h2>
        <form className="admin-inline-form" onSubmit={addCategory}><label>New category<input value={categoryName} onChange={e => setCategoryName(e.target.value)} required placeholder="Category name" /></label>
          <button className="primary-button" type="submit">Add category</button></form>
        <div className="vendor-list">{categories.map(item => <article className="vendor-row" key={item.name}>
          <div><strong>{item.name}</strong><small>{data.hiddenCategories.includes(item.name) ? 'Hidden' : 'Visible'}</small></div>
          <button className="text-button" onClick={() => toggleCategory(item.name)}>{data.hiddenCategories.includes(item.name) ? 'Show' : 'Hide'}</button>
        </article>)}</div>
      </div>
      <div className="vendor-panel admin-section"><h2>Products</h2>
        <div className="vendor-list">{products.map(item => <article className="vendor-row" key={item.id}>
          <img src={item.image} alt="" loading="lazy" /><div><strong>{item.name}</strong><small>{item.category} · {data.hiddenProducts.includes(item.id) ? 'Hidden' : 'Visible'}</small></div>
          <b>₹{item.price}</b><button className="text-button" onClick={() => toggleProduct(item.id)}>{data.hiddenProducts.includes(item.id) ? 'Show' : 'Hide'}</button>
        </article>)}</div>
      </div>
    </>}
    {tab === 'Orders' && <div className="vendor-panel"><h2>Order monitoring</h2>
      {!orders.length && <p>No demo orders yet.</p>}
      <div className="vendor-list">{[...orders].reverse().map(item => <article className="vendor-row" key={item.id}>
        <div><strong>Order #{item.id}</strong><small>{item.items.map(p => p.name + ' × ' + p.quantity).join(', ')}</small></div>
        <b>₹{item.total}</b><select aria-label={'Order status ' + item.id} value={item.status || 'Pending'} onChange={e => onUpdateOrder(item.id, e.target.value)}>
          {['Pending', 'Processing', 'Delivered'].map(s => <option key={s}>{s}</option>)}</select>
      </article>)}</div>
    </div>}
    {tab === 'Bookings' && <div className="vendor-panel"><h2>Booking monitoring</h2>
      {!bookings.length && <p>No demo bookings yet.</p>}
      <div className="vendor-list">{[...bookings].reverse().map(item => <article className="vendor-row" key={item.id}>
        <div><strong>{item.service}</strong><small>{item.gardener} · {item.date} · {item.time}</small></div>
        <b>₹{item.price}</b><select aria-label={'Booking status ' + item.id} value={item.status || 'Pending'} onChange={e => onUpdateBooking(item.id, e.target.value)}>
          {['Pending', 'Accepted', 'Rejected', 'Completed'].map(s => <option key={s}>{s}</option>)}</select>
      </article>)}</div>
    </div>}
    {tab === 'Complaints' && <div className="vendor-panel">
      <div className="vendor-heading"><h2>Complaints & disputes</h2><button className="primary-button" onClick={() => setAddingComplaint(!addingComplaint)}>{addingComplaint ? 'Cancel' : 'Add demo complaint'}</button></div>
      {addingComplaint && <form className="admin-inline-form" onSubmit={addComplaint}><label>Complaint summary<input required value={complaintText} onChange={e => setComplaintText(e.target.value)} placeholder="Use sample details" /></label>
        <button className="primary-button" type="submit">Save demo complaint</button></form>}
      {!data.complaints.length && <p>No complaints to review.</p>}
      <div className="vendor-list">{[...data.complaints].reverse().map(item => <article className="vendor-row" key={item.id}>
        <div><strong>{item.subject}</strong><small>{item.status}</small></div>
        <select aria-label={'Complaint status ' + item.id} value={item.status} onChange={e => save({ ...data, complaints: data.complaints.map(c => c.id === item.id ? { ...c, status: e.target.value } : c) }, 'Complaint status updated.')}>
          {['Open', 'In review', 'Resolved'].map(s => <option key={s}>{s}</option>)}</select>
      </article>)}</div>
    </div>}
    {tab === 'Reports' && <div className="vendor-panel"><h2>Platform reports</h2>
      <p>Totals from the local database's demo records.</p>
      {[['Catalog products', products.length], ['Categories', categories.length], ['Demo orders', orders.length],
        ['Demo bookings', bookings.length], ['Delivered order value', '₹' + deliveredValue], ['Completed booking value', '₹' + bookingValue]]
        .map(([label, value]) => <div className="summary-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}
      <div className="summary-total"><span>Completed value</span><strong>₹{deliveredValue + bookingValue}</strong></div>
    </div>}
  </section>
}
