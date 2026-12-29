import { useState } from 'react'
import './ProductReviews.css'

function Star({ filled }) {
  return <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="m12 2.8 2.8 5.7 6.3.9-4.55 4.43 1.08 6.25L12 17.1l-5.63 2.98 1.08-6.25L2.9 9.4l6.3-.9L12 2.8Z" />
  </svg>
}

export function RatingSummary({ reviews }) {
  if (!reviews.length) return <span className="rating-summary rating-empty">No reviews yet</span>
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
  return <span className="rating-summary" aria-label={`${average.toFixed(1)} out of 5 stars, ${reviews.length} reviews`}>
    <span className="rating-stars" aria-hidden="true"><Star filled /></span>
    <strong>{average.toFixed(1)}</strong><span>· {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
  </span>
}

export default function ProductReviews({ product, reviews, onSubmit }) {
  const [rating, setRating] = useState(5)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (saving || text.trim().length < 10) {
      if (!saving) setMessage('Write at least 10 characters for your review.')
      return
    }
    setSaving(true)
    setMessage('')
    const saved = await onSubmit({ productId: product.id, rating, name, text })
    setSaving(false)
    if (!saved) { setMessage('Could not save the review. Please try again.'); return }
    setName('')
    setText('')
    setRating(5)
    setMessage('Your demo review was saved.')
  }

  return <section className="reviews-section" aria-labelledby="reviews-title">
    <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> COMMUNITY NOTES</div>
      <h2 id="reviews-title">Reviews & ratings</h2></div><RatingSummary reviews={reviews} /></div>
    <div className="reviews-layout">
      <div className="review-list">
        {!reviews.length && <p>No reviews yet. Share the first sample review.</p>}
        {[...reviews].reverse().map(review => <article className="review-card" key={review.id}>
          <div className="review-heading"><strong>{review.name}</strong><time dateTime={review.date}>{new Date(review.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time></div>
          <div className="rating-stars" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, index) => <Star key={index} filled={index < review.rating} />)}
          </div>
          <p>{review.text}</p>
        </article>)}
      </div>
      <form className="review-form" onSubmit={submit}>
        <h3>Write a review</h3>
        <p>Use sample details for this demo.</p>
        <fieldset><legend>Your rating</legend><div className="review-rating-input">
          {[1, 2, 3, 4, 5].map(value => <label key={value} className={value <= rating ? 'selected' : ''}>
            <input type="radio" name="review-rating" value={value} checked={value === rating} onChange={() => setRating(value)} aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`} />
            <Star filled={value <= rating} />
          </label>)}
        </div></fieldset>
        <label>Display name (optional)<input value={name} maxLength={40} onChange={e => setName(e.target.value)} placeholder="GreenNest guest" /></label>
        <label>Review<textarea value={text} minLength={10} maxLength={500} required onChange={e => setText(e.target.value)} placeholder="Share your thoughts about this product" rows={4} /></label>
        <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Submit demo review'}</button>
        {message && <p role="status">{message}</p>}
      </form>
    </div>
  </section>
}
