import { useEffect, useState } from 'react'
import { getSellerRating, getSellerReviews } from '../../api/studentListingsApi'

const panel = 'fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'
const sellerRatingCache = new Map()
const validSellerId = (sellerId) => Number.isSafeInteger(Number(sellerId)) && Number(sellerId) > 0

const readSellerRating = (sellerId, force = false) => {
  const key = String(sellerId)
  if (force) sellerRatingCache.delete(key)
  if (!sellerRatingCache.has(key)) {
    const request = getSellerRating(sellerId).catch((error) => {
      sellerRatingCache.delete(key)
      throw error
    })
    sellerRatingCache.set(key, request)
  }
  return sellerRatingCache.get(key)
}

export function invalidateSellerRatingCache(sellerId) {
  sellerRatingCache.delete(String(sellerId))
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('collegecart:seller-rating-updated', { detail: sellerId }))
}

export function SellerRatingBadge({ sellerId, onOpen }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let mounted = true
    if (!validSellerId(sellerId)) {
      setError(true)
      setSummary(null)
      return () => { mounted = false }
    }
    const load = (force = false) => readSellerRating(sellerId, force).then((value) => {
      if (mounted) { setSummary(value); setError(false) }
    }).catch(() => { if (mounted) setError(true) })
    const refresh = (event) => {
      if (String(event.detail) === String(sellerId)) { setSummary(null); load(true) }
    }
    load()
    window.addEventListener('collegecart:seller-rating-updated', refresh)
    return () => { mounted = false; window.removeEventListener('collegecart:seller-rating-updated', refresh) }
  }, [sellerId])
  const content = error ? 'Rating unavailable' : !summary ? 'Loading rating…'
    : summary.averageRating == null ? 'No reviews yet'
      : `${Number(summary.averageRating).toFixed(1)} / 5 · ${summary.totalReviews} ${summary.totalReviews === 1 ? 'review' : 'reviews'}`
  return <button type="button" disabled={!validSellerId(sellerId)} onClick={onOpen} className="mt-1 text-left text-xs font-semibold text-[#633D29] underline decoration-[#A8795D] underline-offset-2 disabled:cursor-not-allowed disabled:no-underline">Seller rating: {content}</button>
}

export function SellerReviewForm({ transaction, onClose, onSubmit }) {
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    const text = reviewText.trim()
    if (text.length < 10 || text.length > 1000) {
      setError('Write between 10 and 1000 characters.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSubmit(transaction.id, { rating, reviewText: text })
    } catch (e) {
      setError(e.message || 'Your review could not be submitted.')
    } finally {
      setSaving(false)
    }
  }
  return <div className={panel} role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full max-w-lg rounded-2xl bg-[#F7EFE5] p-6 text-[#321B12] shadow-xl">
    <h2 id="review-title" className="text-xl font-bold">Review {transaction.sellerName}</h2>
    <p className="mt-1 text-sm text-[#633D29]">Verified transaction · {transaction.listingTitle}</p>
    <form onSubmit={submit} className="mt-5 space-y-4">
      <fieldset><legend className="text-sm font-semibold">Your rating</legend><div className="mt-2 flex gap-2" role="radiogroup" aria-label="Rating from 1 to 5 stars">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" role="radio" aria-checked={rating === star} aria-label={`${star} star${star > 1 ? 's' : ''}`} onClick={() => setRating(star)} className={`text-3xl ${star <= rating ? 'text-[#A8795D]' : 'text-[#E8D5C1]'}`}>★</button>)}</div></fieldset>
      <label className="block text-sm font-semibold">Written review<textarea required minLength={10} maxLength={1000} value={reviewText} onChange={(event) => setReviewText(event.target.value)} rows={5} className="mt-2 w-full rounded-lg border border-[#E8D5C1] bg-white p-3 font-normal" placeholder="Share your experience with this seller" /></label>
      <p className="text-xs text-[#633D29]">{reviewText.trim().length}/1000 characters (minimum 10)</p>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg border border-[#A8795D] px-4 py-2">Cancel</button><button disabled={saving} className="rounded-lg bg-[#633D29] px-4 py-2 font-semibold text-white disabled:opacity-50">{saving ? 'Submitting…' : 'Submit review'}</button></div>
    </form>
  </section></div>
}

export function SellerReviewsPanel({ sellerId, sellerName, onClose }) {
  const [rating, setRating] = useState(null)
  const [reviews, setReviews] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    if (!validSellerId(sellerId)) {
      setError('Seller information is unavailable.')
      return () => { active = false }
    }
    const numericSellerId = Number(sellerId)
    Promise.all([getSellerRating(numericSellerId), getSellerReviews(numericSellerId)]).then(([summary, rows]) => {
      if (!active) return
      setRating(summary)
      setReviews(rows)
    }).catch((e) => { if (active) setError(e.message || 'Seller reviews could not be loaded.') })
    return () => { active = false }
  }, [sellerId])
  return <div className={panel} role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="seller-reviews-title" className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#F7EFE5] p-6 text-[#321B12] shadow-xl">
    <div className="flex items-start justify-between gap-4"><div><h2 id="seller-reviews-title" className="text-xl font-bold">{sellerName}: seller reviews</h2>{rating && <p className="mt-1 text-sm text-[#633D29]">{rating.totalReviews === 0 ? 'No reviews yet' : `${Number(rating.averageRating).toFixed(1)} out of 5 stars · ${rating.totalReviews} ${rating.totalReviews === 1 ? 'review' : 'reviews'}`}</p>}</div><button onClick={onClose} className="rounded-lg border border-[#A8795D] px-3 py-1">Close</button></div>
    {error ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p> : !rating ? <p className="mt-5 text-sm text-[#633D29]">Loading reviews…</p> : reviews.length ? <div className="mt-5 space-y-3">{reviews.map((review) => <article key={review.id} className="rounded-xl border border-[#E8D5C1] bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><strong>{review.reviewerName}</strong><span className="text-[#A8795D]" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><div className="mt-1 flex flex-wrap gap-x-3 text-xs text-[#633D29]"><time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>{review.verifiedTransaction && <span className="font-semibold">✓ Verified Transaction</span>}</div><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{review.reviewText}</p></article>)}</div> : <p className="mt-5 rounded-xl bg-white p-5 text-sm text-[#633D29]">No reviews yet.</p>}
  </section></div>
}
