import { useState } from 'react'
import { cities } from '../shared/market.js'
import './MarketLocation.css'

const trackingKey = 'greennest-partner-applications'

function readTracked() {
  try {
    const ids = JSON.parse(localStorage.getItem(trackingKey) || '[]')
    return Array.isArray(ids) ? ids.filter(Number.isFinite) : []
  } catch { return [] }
}

export function CitySelector({ city, onChange }) {
  return <div className="market-location page-width">
    <label>Shopping city <select value={city} onChange={event => onChange(event.target.value)}>
      {cities.map(item => <option key={item}>{item}</option>)}
    </select></label>
    <span>Showing local nurseries and gardeners</span>
  </div>
}

function makeForm(city, application) {
  return { type: application?.type || 'Nursery', name: application?.name || '',
    city: application?.city || city, specialty: application?.specialty || '', services: application?.services || [],
    businessDescription: application?.businessDescription || '', operatingArea: application?.operatingArea || '',
    evidenceAvailability: application?.evidenceAvailability || 'Not yet available' }
}

export function PartnerApplication({ city, services, applications, onSubmit, onResubmit }) {
  const [tracked, setTracked] = useState(readTracked)
  const [form, setForm] = useState(() => makeForm(city))
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(() => !readTracked().length)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const mine = applications.filter(item => tracked.includes(item.id))

  function change(field, value) {
    setForm(previous => ({ ...previous, [field]: value }))
    setError('')
  }
  function start(application) {
    setEditing(application?.id || null)
    setForm(makeForm(city, application))
    setShowForm(true)
    setMessage('')
    setError('')
  }
  async function submit(event) {
    event.preventDefault()
    if (saving) return
    if (!form.name.trim() || !form.businessDescription.trim() || !form.operatingArea.trim() ||
      (form.type === 'Gardener' && (!form.specialty.trim() || !form.services.length))) {
      setError('Complete the business details and select at least one service for gardeners.')
      return
    }
    setSaving(true)
    setError('')
    const result = editing ? await onResubmit(editing, form) : await onSubmit(form)
    setSaving(false)
    if (!result) {
      setError('Could not save the application. Check the details and try again.')
      return
    }
    if (!editing) {
      const ids = [...new Set([...tracked, result])]
      setTracked(ids)
      try { localStorage.setItem(trackingKey, JSON.stringify(ids)) } catch { /* Tracking remains on this page. */ }
    }
    setMessage(editing ? 'Changes submitted for review.' : 'Application submitted for review.')
    setShowForm(false)
    setEditing(null)
  }

  return <section className="page-width partner-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="#top">Home</a><span>/</span><span aria-current="page">Partner application</span></nav>
    <div className="cart-page-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> GREENNEST PARTNERS</div><h1>Partner application</h1></div></div>
    <p className="partner-note">Submit sample business details for manual admin review. Do not enter private documents or registration numbers.</p>
    {message && <p role="status" className="vendor-message">{message}</p>}
    {!!mine.length && <div className="vendor-panel partner-history"><h2>Applications in this browser</h2>
      {mine.map(item => <article className="partner-history-item" key={item.id}>
        <strong>{item.name}</strong><span>{item.type} · {item.city} · {item.status}</span>
        {item.review?.notes && <p>Review notes: {item.review.notes}</p>}
        {item.status === 'Changes requested' && <button className="text-button" onClick={() => start(item)}>Edit and resubmit</button>}
      </article>)}
    </div>}
    {showForm ? <form className="partner-form" onSubmit={submit}>
      <h2>{editing ? 'Update application' : 'New application'}</h2>
      <label>Partner type<select value={form.type} onChange={e => change('type', e.target.value)}>
        <option>Nursery</option><option>Gardener</option>
      </select></label>
      <label>Business or gardener display name<input value={form.name} maxLength={60} required onChange={e => change('name', e.target.value)} placeholder="Sample display name" /></label>
      <label>City<select value={form.city} onChange={e => change('city', e.target.value)}>{cities.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Operating area<input value={form.operatingArea} maxLength={120} required onChange={e => change('operatingArea', e.target.value)} placeholder="For example, central Bengaluru" /></label>
      <label>Business description<textarea value={form.businessDescription} maxLength={500} required onChange={e => change('businessDescription', e.target.value)} placeholder="Describe the nursery or gardening business" /></label>
      <label>Business registration evidence<select value={form.evidenceAvailability} onChange={e => change('evidenceAvailability', e.target.value)}>
        <option>Not yet available</option><option>Available</option>
      </select></label>
      {form.type === 'Gardener' && <>
        <label>Specialty<input value={form.specialty} maxLength={100} required onChange={e => change('specialty', e.target.value)} placeholder="For example, lawn care" /></label>
        <fieldset><legend>Services offered</legend>{services.map(service => <label className="partner-check" key={service.name}>
          <input type="checkbox" checked={form.services.includes(service.name)} onChange={e => change('services', e.target.checked
            ? [...form.services, service.name] : form.services.filter(name => name !== service.name))} />{service.name}
        </label>)}</fieldset>
      </>}
      {error && <p role="alert">{error}</p>}
      <div className="vendor-actions"><button className="primary-button" type="submit" disabled={saving}>
        {saving ? 'Submitting…' : editing ? 'Resubmit application' : 'Submit demo application'}</button>
        {mine.length > 0 && <button className="text-button" type="button" onClick={() => { setShowForm(false); setError('') }}>Cancel</button>}
      </div>
    </form> : <button className="primary-button" onClick={() => start(null)}>Add another application</button>}
  </section>
}
