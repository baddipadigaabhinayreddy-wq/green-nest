import { updateDescription } from './customerUpdates.js'
import './CustomerUpdates.css'

export function UpdatesIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
  </svg>
}

export default function CustomerUpdates({ updates, readIds, onMarkRead }) {
  const unread = updates.filter(item => !readIds.includes(String(item.id)))
  return <div className="updates-section">
    <div className="updates-heading"><div><h2>Customer updates</h2><p>Order and booking status changes appear here.</p></div>
      <button className="text-button" disabled={!unread.length} onClick={() => onMarkRead(unread.map(item => item.id))}>Mark all as read</button>
    </div>
    {!updates.length ? <div className="cart-empty"><span className="category-icon"><UpdatesIcon /></span>
      <h3>No updates yet</h3><p>Complete a demo order or booking to see updates here.</p>
      <a className="primary-button" href="#collection">Explore products</a></div> :
      <div className="updates-list">{updates.map(item => {
        const description = updateDescription(item)
        const isRead = readIds.includes(String(item.id))
        return <article className={isRead ? 'update-card' : 'update-card unread'} key={item.id}>
          <span className="update-icon"><UpdatesIcon /></span>
          <div><div className="update-title"><strong>{description.title}</strong>{!isRead && <span className="new-update">New</span>}</div>
            <p>{description.detail} · {item.date ? new Date(item.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Earlier activity'}</p>
            <a className="text-button" href={description.href} onClick={() => onMarkRead([item.id])}>View {item.kind} →</a>
          </div>
          {!isRead && <button className="text-button update-read" onClick={() => onMarkRead([item.id])}>Mark read</button>}
        </article>
      })}</div>}
  </div>
}
