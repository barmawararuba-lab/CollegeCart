import { useEffect, useState } from 'react'

export function MarketplaceOfferModal({ listing, counterOffer, onClose, onSubmit }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (listing) setAmount(counterOffer ? String(counterOffer.amount) : '')
    setError('')
  }, [listing, counterOffer])

  if (!listing) return null

  const submit = async (event) => {
    event.preventDefault()
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0 || Math.round(value * 100) !== value * 100) {
      setError('Enter a positive amount with up to two decimal places.')
      return
    }
    if (value > Number(listing.askingPrice)) {
      setError('Your offer cannot exceed the listing price.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSubmit(value)
      onClose()
    } catch (requestError) {
      setError(requestError?.message || 'The offer could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#321B12]/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section role="dialog" aria-modal="true" aria-labelledby="offer-dialog-title" className="w-full max-w-md rounded-xl border border-[#D8C3AE] bg-[#F7EFE5] p-5 shadow-xl">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#A8795D]">{counterOffer ? 'Respond with a counteroffer' : 'Marketplace offer'}</p>
      <h2 id="offer-dialog-title" className="mt-1 text-xl font-bold text-[#321B12]">{listing.title}</h2>
      <p className="mt-1 text-sm text-[#633D29]">Listed for ₹{Number(listing.askingPrice).toLocaleString('en-IN')}</p>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="block text-sm font-semibold text-[#321B12]">{counterOffer ? 'Counteroffer amount' : 'Your offer'}
          <div className="mt-1 flex items-center rounded-lg border border-[#D8C3AE] bg-white px-3 focus-within:border-[#633D29]">
            <span aria-hidden="true" className="text-[#633D29]">₹</span>
            <input autoFocus required type="number" min="0.01" max={listing.askingPrice} step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="min-h-11 w-full bg-transparent px-2 outline-none" />
          </div>
        </label>
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-10 rounded-lg border border-[#D8C3AE] px-4 text-sm font-semibold text-[#633D29]">Cancel</button>
          <button disabled={saving} className="min-h-10 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white disabled:opacity-60">{saving ? 'Sending…' : counterOffer ? 'Send counteroffer' : 'Submit offer'}</button>
        </div>
      </form>
    </section>
  </div>
}
