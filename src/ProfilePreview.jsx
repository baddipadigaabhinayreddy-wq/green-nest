import { useState } from 'react'
import './ProfilePreview.css'

const sampleProfile = { name: 'GreenNest Guest', city: 'Ahmedabad', interest: 'Indoor plants' }
const storageKey = 'greennest-profile-preview'

function readPreview() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    return saved ? { ...sampleProfile, ...saved } : { ...sampleProfile }
  } catch {
    return { ...sampleProfile }
  }
}

export default function ProfilePreview() {
  const [profile, setProfile] = useState(readPreview)
  const [draft, setDraft] = useState(profile)
  const [message, setMessage] = useState('')

  function changeField(event) {
    const { name, value } = event.target
    setDraft(previous => ({ ...previous, [name]: value }))
    setMessage('')
  }

  function save(event) {
    event.preventDefault()
    const next = { ...draft, name: draft.name.trim(), city: draft.city.trim() }
    if (!next.name || !next.city) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setProfile(next)
      setDraft(next)
      setMessage('Sample profile saved in this browser.')
    } catch {
      setMessage('Browser storage is unavailable. Your changes could not be saved.')
    }
  }

  function reset() {
    setDraft({ ...sampleProfile })
    setMessage('Sample values restored in the form. Save to keep them.')
  }

  return <section className="page-width profile-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <a href="#top">Home</a><span>/</span><span aria-current="page">Profile preview</span>
    </nav>
    <div className="cart-page-heading"><div>
      <div className="eyebrow"><span className="eyebrow-line"></span> YOUR GREENNEST SPACE</div>
      <h1>Profile preview</h1>
    </div></div>
    <p className="profile-note">Edit a sample profile in this browser. This preview does not create an account.</p>
    <div className="profile-layout">
      <aside className="profile-card">
        <span className="profile-avatar" aria-hidden="true">{profile.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span>
        <h2>{profile.name}</h2>
        <p>{profile.city}</p>
        <p className="profile-interest">{profile.interest}</p>
        <a className="text-button" href="#/activity/orders">View orders & bookings →</a>
      </aside>
      <form className="profile-form" onSubmit={save}>
        <h2>Edit sample details</h2>
        <label>Display name<input name="name" value={draft.name} onChange={changeField} maxLength={60} required /></label>
        <label>City<input name="city" value={draft.city} onChange={changeField} maxLength={60} required /></label>
        <label>Plant interest<select name="interest" value={draft.interest} onChange={changeField}>
          {['Indoor plants', 'Flowering plants', 'Pots & planters', 'Garden tools'].map(value => <option key={value}>{value}</option>)}
        </select></label>
        <div className="profile-actions">
          <button className="primary-button" type="submit">Save sample profile</button>
          <button className="text-button" type="button" onClick={reset}>Restore sample values</button>
        </div>
        {message && <p role="status">{message}</p>}
      </form>
    </div>
  </section>
}
