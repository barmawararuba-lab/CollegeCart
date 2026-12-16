const ACTION_LABELS = {
  OFFERED: 'Offer submitted', ACCEPTED: 'Offer accepted', REJECTED: 'Offer rejected',
  COUNTERED: 'Counteroffer sent', COUNTER_ACCEPTED: 'Counteroffer accepted',
  COUNTER_REJECTED: 'Counteroffer rejected',
}

export function marketplaceOfferActionLabel(action) {
  const key = String(action || '').toUpperCase()
  return ACTION_LABELS[key] || String(action || '').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function marketplaceOfferStatusLabel(offer) {
  const status = String(offer?.status || '').toUpperCase()
  const history = offer?.history || []
  const latest = history.length ? String(history[history.length - 1]?.action || '').toUpperCase() : ''
  if (status === 'PENDING_SELLER') return 'Offer awaiting seller response'
  if (status === 'PENDING_BUYER') return 'Counteroffer awaiting buyer response'
  if (status === 'ACCEPTED') return latest === 'COUNTER_ACCEPTED' ? 'Counteroffer accepted' : 'Offer accepted'
  if (status === 'REJECTED') return latest === 'COUNTER_REJECTED' ? 'Counteroffer rejected' : 'Offer rejected'
  if (status === 'COUNTERED') return 'Counteroffer sent'
  return marketplaceOfferActionLabel(status)
}
