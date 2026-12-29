import { useState } from 'react'
import { defaultCity } from '../shared/market.js'
import './MarketLocation.css'

const checklist = [
  ['businessDetails', 'Business details reviewed'],
  ['registrationEvidence', 'Business registration evidence reviewed manually'],
  ['offerings', 'Products or services reviewed'],
]

export default function PartnerReview({ applications, onReview }) {
  const [selected, setSelected] = useState(null)
  const [checks, setChecks] = useState({})
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const application = applications.find(item => item.id === selected)
  const canApprove = checklist.every(([key]) => checks[key]) &&
    (!application?.evidenceAvailability || application.evidenceAvailability === 'Available')

  function open(item) {
    setSelected(item.id)
    setChecks({})
    setNotes('')
    setMessage('')
  }
  async function decide(decision) {
    if (saving) return
    if (decision !== 'Approved' && !notes.trim()) {
      setMessage('Add a reason for this decision.')
      return
    }
    setSaving(true)
    const saved = await onReview({ id: selected, decision, checks, notes })
    setSaving(false)
    if (saved) {
      setSelected(null)
      setMessage('Application review saved.')
    } else setMessage('Could not save the review. Refresh and try again.')
  }

  return <div className="vendor-panel"><h2>Nursery & gardener applications</h2>
    <a className="text-button" href="#/partner-application">Open partner application →</a>
    {message && <p role="status">{message}</p>}
    <div className="vendor-list">{applications.map(item => <article className="vendor-row" key={item.id}>
      <div><strong>{item.name}</strong><small>{item.type} · {item.city || defaultCity} · {item.status}</small>
        {item.review?.notes && <small>Review notes: {item.review.notes}</small>}</div>
      {item.status === 'Pending' && <button className="text-button" onClick={() => open(item)}>Review</button>}
    </article>)}</div>
    {application?.status === 'Pending' && <section className="partner-review">
      <h3>Review {application.name}</h3>
      <p>{application.businessDescription || 'Earlier application without a business description.'}</p>
      <p>Operating area · {application.operatingArea || application.city || defaultCity}</p>
      <p>Registration evidence · {application.evidenceAvailability || 'Not recorded'}</p>
      {application.type === 'Gardener' && <p>Services · {(application.services || []).join(', ')}</p>}
      <p>Review business evidence through your usual manual process before recording a check.</p>
      <fieldset><legend>Review checklist</legend>{checklist.map(([key, label]) => <label className="partner-check" key={key}>
        <input type="checkbox" checked={!!checks[key]} onChange={e => setChecks({ ...checks, [key]: e.target.checked })} />{label}
      </label>)}</fieldset>
      <label>Review notes<textarea value={notes} maxLength={500} onChange={e => setNotes(e.target.value)} placeholder="Explain any requested changes or rejection" /></label>
      <div className="vendor-actions">
        <button className="primary-button" disabled={!canApprove || saving} onClick={() => decide('Approved')}>Approve</button>
        <button className="text-button" disabled={saving} onClick={() => decide('Changes requested')}>Request changes</button>
        <button className="remove-item" disabled={saving} onClick={() => decide('Rejected')}>Reject</button>
        <button className="text-button" onClick={() => { setSelected(null); setMessage('') }}>Cancel</button>
      </div>
    </section>}
  </div>
}
