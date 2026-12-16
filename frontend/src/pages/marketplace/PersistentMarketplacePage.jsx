import { useCallback, useEffect, useMemo, useState } from 'react'
import { Edit3, Plus, Search, ShieldCheck, Tag } from 'lucide-react'
import { acceptMarketplaceCounter, acceptMarketplaceOffer, browseListings, confirmMarketplaceTransaction, counterMarketplaceOffer, createListing, getMarketplaceTransactions, getMyMarketplaceOffers, getReceivedMarketplaceOffers, getCategories, getMyListings, getMarketplaceConversations, getMarketplaceMessages, markMarketplaceConversationRead, openMarketplaceConversationForListing, openMarketplaceConversationForTransaction, rejectMarketplaceCounter, rejectMarketplaceOffer, sendMarketplaceMessage, submitMarketplaceOffer, submitSellerReview, updateListing, updateListingStatus, updateMarketplaceMeetingDetails, getMarketplacePickupCode, regenerateMarketplacePickupCode, verifyMarketplacePickupCode } from '../../api/studentListingsApi'
import { useAuth } from '../../context/AuthContext'
import { marketplaceOfferActionLabel, marketplaceOfferStatusLabel } from '../../utils/marketplaceOfferLabels'
import { PersistentSellItemModal } from '../../components/marketplace/PersistentSellItemModal'
import { ContactSellerModal } from '../../components/marketplace/ContactSellerModal'
import { MarketplaceOfferModal } from '../../components/marketplace/MarketplaceOfferModal'
import { invalidateSellerRatingCache, SellerRatingBadge, SellerReviewForm, SellerReviewsPanel } from '../../components/marketplace/SellerReviewPanels'
import { MarketplaceInbox } from '../../components/marketplace/MarketplaceInbox'
import { MarketplaceMeetingDetails } from '../../components/marketplace/MarketplaceMeetingDetails'

const label = (value) => String(value || '').replace('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
const pretty = (item) => ({ ...item, price: Number(item.askingPrice), image: item.imageUrls?.[0] || '', location: 'Campus pickup', postedDate: new Date(item.createdAt).toLocaleDateString(), seller: { id: item.sellerId, name: item.sellerDisplayName, dorm: 'Student', verifiedStudent: true } })

export default function PersistentMarketplacePage() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [items, setItems] = useState([])
  const [mine, setMine] = useState([])
  const [view, setView] = useState('all')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [condition, setCondition] = useState('')
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState(null)
  const [contacting, setContacting] = useState(null)
  const [offerPanel, setOfferPanel] = useState(null)
  const [offers, setOffers] = useState([])
  const [receivedOffers, setReceivedOffers] = useState([])
  const [transactions, setTransactions] = useState([])
  const [activeTransactionListingIds, setActiveTransactionListingIds] = useState([])
  const [transactionsAvailable, setTransactionsAvailable] = useState(false)
  const [offersLoading, setOffersLoading] = useState(false)
  const [offerListing, setOfferListing] = useState(null)
  const [reviewingTransaction, setReviewingTransaction] = useState(null)
  const [reviewSeller, setReviewSeller] = useState(null)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [conversationMessages, setConversationMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messagesError, setMessagesError] = useState('')
  const [pickupCodes, setPickupCodes] = useState({})
  const [pickupInputs, setPickupInputs] = useState({})
  const [expiredPickupCodes, setExpiredPickupCodes] = useState({})

  const loadOfferPanel = useCallback(async (panel = offerPanel) => {
    if (!panel) return
    setOffersLoading(true)
    setError('')
    try {
      if (panel === 'mine') setOffers(await getMyMarketplaceOffers())
      if (panel === 'received') setReceivedOffers(await getReceivedMarketplaceOffers())
      if (panel === 'transactions') {
        const rows = await getMarketplaceTransactions()
        setTransactions(rows)
        setActiveTransactionListingIds(rows.filter((row) => row.status === 'IN_PROGRESS').map((row) => row.listingId))
        setTransactionsAvailable(true)
      }
    } catch (loadError) {
      setError(loadError?.message || 'Marketplace activity could not be loaded.')
    } finally {
      setOffersLoading(false)
    }
  }, [offerPanel])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    setNotice('')
    const categoryRequest = getCategories()
    const myListingsRequest = getMyListings()
    const transactionsRequest = getMarketplaceTransactions()
    const browseRequest = view === 'all'
      ? browseListings({ search: search.trim(), categoryId, condition, page, size: 12 })
      : Promise.resolve(null)
    const [categoryResult, mineResult, browseResult, transactionsResult] = await Promise.allSettled([categoryRequest, myListingsRequest, browseRequest, transactionsRequest])
    if (categoryResult.status === 'fulfilled') {
      setCategories(categoryResult.value.filter((row) => row.active))
    } else {
      setCategories([])
      setNotice('Marketplace categories could not be loaded. You can still browse available listings.')
    }
    if (mineResult.status === 'fulfilled') {
      setMine(mineResult.value)
    } else {
      setMine([])
    }
    if (transactionsResult.status === 'fulfilled') {
      setTransactions(transactionsResult.value)
      setActiveTransactionListingIds(transactionsResult.value
        .filter((transaction) => transaction.status === 'IN_PROGRESS')
        .map((transaction) => transaction.listingId))
      setTransactionsAvailable(true)
    } else {
      setTransactionsAvailable(false)
      setActiveTransactionListingIds([])
    }
    try {
      if (view === 'all') {
        if (browseResult.status === 'rejected') throw browseResult.reason
        const result = browseResult.value
        setItems(result.content || [])
        setPages(Math.max(result.totalPages, 1))
        if (mineResult.status === 'rejected') {
          setNotice(mineResult.reason?.status === 401 || mineResult.reason?.status === 403
            ? 'Your personal listings could not be verified. Sign in again to manage your own listings.'
            : 'Your listings could not be loaded. Browsing remains available.')
        }
      } else {
        if (mineResult.status === 'rejected') throw mineResult.reason
        const mineRows = mineResult.value
        const filtered = mineRows.filter((item) => (!search || `${item.title} ${item.description} ${item.sellerDisplayName}`.toLowerCase().includes(search.toLowerCase())) && (!categoryId || String(item.categoryId) === categoryId) && (!condition || item.condition === condition))
        setItems(filtered)
        setPages(1)
      }
    } catch (loadError) {
      setItems([])
      setPages(1)
      const status = loadError?.status
      setError(status === 401
        ? 'Your sign-in session is missing, expired, or invalid. Please sign in again to browse the marketplace.'
        : status === 403
          ? 'This account does not have student access to the marketplace.'
          : loadError?.message || 'Could not load campus listings. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [view, search, categoryId, condition, page])

  useEffect(() => { load() }, [load])
  useEffect(() => { if (offerPanel) loadOfferPanel(offerPanel) }, [offerPanel, loadOfferPanel])
  const visible = useMemo(() => items.map(pretty), [items])
  const owned = (item) => mine.some((listing) => listing.id === item.id)

  const save = async (payload, existing) => {
    if (existing) await updateListing(existing.id, payload)
    else await createListing(payload)
    setEditing(null)
    await load()
  }
  const status = async (id, value) => {
    try {
      await updateListingStatus(id, value)
      await load()
    } catch (e) {
      if (/accepted Marketplace offer is in progress/i.test(e?.message || '')) {
        setNotice('An accepted offer is in progress. Complete the transaction from the Transactions tab.')
        setOfferPanel('transactions')
      } else {
        setError(e.message || 'The listing status could not be updated.')
      }
    }
  }
  const submitOffer = async (amount) => {
    if (offerListing?.counterOffer) {
      await counterMarketplaceOffer(offerListing.counterOffer.id, amount)
    } else {
      await submitMarketplaceOffer(offerListing.listing.id, amount)
    }
    setNotice(offerListing?.counterOffer ? 'Your counteroffer was sent.' : 'Your offer was sent to the seller.')
    if (offerPanel) await loadOfferPanel(offerPanel)
  }
  const runOfferAction = async (action, successMessage, refreshMarketplace = false) => {
    try {
      const result = await action()
      if (refreshMarketplace) await load()
      await loadOfferPanel(offerPanel)
      setNotice(result?.status === 'COMPLETED'
        ? 'Transaction completed. The listing is now marked sold.'
        : successMessage)
    } catch (actionError) {
      setError(actionError?.message || 'The Marketplace action could not be completed.')
    }
  }
  const submitReview = async (transactionId, payload) => {
    await submitSellerReview(transactionId, payload)
    const reviewedTransaction = reviewingTransaction
    setReviewingTransaction(null)
    setNotice('Your verified seller review was submitted.')
    if (reviewedTransaction) {
      invalidateSellerRatingCache(reviewedTransaction.sellerId)
      setReviewSeller({ id: reviewedTransaction.sellerId, name: reviewedTransaction.sellerName })
    }
    await loadOfferPanel('transactions')
  }
  const refreshConversations = async () => {
    const rows = await getMarketplaceConversations()
    setConversations(rows)
    return rows
  }
  const selectConversation = async (conversation) => {
    setActiveConversation(conversation)
    setMessagesLoading(true)
    setMessagesError('')
    try {
      await markMarketplaceConversationRead(conversation.id)
      setConversationMessages(await getMarketplaceMessages(conversation.id))
      const rows = await refreshConversations()
      setActiveConversation(rows.find((row) => row.id === conversation.id) || conversation)
    } catch (messageError) {
      setMessagesError(messageError?.message || 'The conversation could not be loaded.')
    } finally {
      setMessagesLoading(false)
    }
  }
  const openInbox = async (conversationId) => {
    setMessagesOpen(true)
    setMessagesError('')
    try {
      const rows = await refreshConversations()
      const conversation = rows.find((row) => String(row.id) === String(conversationId)) || rows[0]
      if (conversation) await selectConversation(conversation)
      else { setActiveConversation(null); setConversationMessages([]) }
    } catch (messageError) {
      setMessagesError(messageError?.message || 'Your conversations could not be loaded.')
    }
  }
  const sendReply = async (conversationId, text) => {
    await sendMarketplaceMessage(conversationId, text)
    setConversationMessages(await getMarketplaceMessages(conversationId))
    const rows = await refreshConversations()
    setActiveConversation(rows.find((row) => row.id === conversationId) || activeConversation)
  }
  const sendListingMessage = async ({ text }) => {
    const conversation = await openMarketplaceConversationForListing(contacting.id)
    await sendMarketplaceMessage(conversation.id, text)
    await openInbox(conversation.id)
  }
  const openTransactionMessages = async (transactionId) => {
    try {
      const conversation = await openMarketplaceConversationForTransaction(transactionId)
      await openInbox(conversation.id)
    } catch (messageError) {
      setError(messageError?.message || 'The transaction conversation could not be opened.')
    }
  }
  const openMarketplaceNotification = async ({ targetType, targetId }) => {
    try {
      if (targetType === 'CONVERSATION') {
        setOfferPanel(null)
        await openInbox(targetId)
      } else if (targetType === 'TRANSACTION') {
        const rows = await getMarketplaceTransactions()
        setTransactions(rows)
        setActiveTransactionListingIds(rows.filter((row) => row.status === 'IN_PROGRESS').map((row) => row.listingId))
        setOfferPanel('transactions')
      } else if (targetType === 'OFFER') {
        const [mineRows, receivedRows] = await Promise.all([getMyMarketplaceOffers(), getReceivedMarketplaceOffers()])
        setOffers(mineRows)
        setReceivedOffers(receivedRows)
        setOfferPanel(mineRows.some((offer) => String(offer.id) === String(targetId)) ? 'mine' : 'received')
      }
    } catch (targetError) {
      setError(targetError?.message || 'The notification destination could not be opened.')
    }
  }
  const saveMeetingDetails = async (transactionId, details) => {
    const updated = await updateMarketplaceMeetingDetails(transactionId, details)
    setTransactions((rows) => rows.map((row) => row.id === transactionId ? updated : row))
    return updated
  }
  const showPickupCode = async (transactionId, regenerate = false) => {
    try {
      const result = await (regenerate ? regenerateMarketplacePickupCode(transactionId) : getMarketplacePickupCode(transactionId))
      setPickupCodes((codes) => ({ ...codes, [transactionId]: result }))
      setExpiredPickupCodes((codes) => ({ ...codes, [transactionId]: false }))
      setError('')
    } catch (pickupError) {
      if (/expired/i.test(pickupError?.message || '')) setExpiredPickupCodes((codes) => ({ ...codes, [transactionId]: true }))
      setError(pickupError?.message || 'Pickup code could not be retrieved.')
    }
  }
  const verifyPickup = async (transactionId) => {
    await runOfferAction(() => verifyMarketplacePickupCode(transactionId, pickupInputs[transactionId] || ''), 'Seller handover verified.')
    setPickupInputs((inputs) => ({ ...inputs, [transactionId]: '' }))
  }
  useEffect(() => {
    const handleTarget = (event) => {
      try { sessionStorage.removeItem('collegecart_marketplace_notification_target') } catch { /* Optional navigation state. */ }
      if (event.detail) void openMarketplaceNotification(event.detail)
    }
    window.addEventListener('collegecart:marketplace-notification', handleTarget)
    try {
      const queued = sessionStorage.getItem('collegecart_marketplace_notification_target')
      if (queued) {
        sessionStorage.removeItem('collegecart_marketplace_notification_target')
        void openMarketplaceNotification(JSON.parse(queued))
      }
    } catch { /* Ignore malformed optional navigation state. */ }
    return () => window.removeEventListener('collegecart:marketplace-notification', handleTarget)
  })
  const offerCard = (offer, received) => <article key={offer.id} className="rounded-xl border border-[#D8C3AE] bg-white p-4 shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h3 className="font-bold text-[#321B12]">{offer.listingTitle}</h3><p className="mt-1 text-sm text-[#633D29]">{received ? `From ${offer.buyerName}` : `Seller: ${offer.sellerName}`}</p></div>
      <span className="rounded-full bg-[#F7EFE5] px-3 py-1 text-xs font-bold text-[#633D29]">{marketplaceOfferStatusLabel(offer)}</span>
    </div>
    <p className="mt-3 text-lg font-bold text-[#633D29]">Offer: ₹{Number(offer.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })} <span className="text-sm font-normal">· listed ₹{Number(offer.askingPrice).toLocaleString('en-IN')}</span></p>
    {offer.history?.length > 0 && <ol className="mt-3 space-y-1 border-l-2 border-[#E8D5C1] pl-3 text-xs text-[#715744]">{offer.history.map((entry) => <li key={entry.id}>{marketplaceOfferActionLabel(entry.action)} · ₹{Number(entry.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })} · {entry.actorName} · {new Date(entry.createdAt).toLocaleString()}</li>)}</ol>}
    {received && offer.status === 'PENDING_SELLER' && <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => runOfferAction(() => acceptMarketplaceOffer(offer.id), 'Offer accepted. The listing remains available until both parties confirm completion.')} className="min-h-9 rounded-lg bg-[#633D29] px-3 text-sm font-semibold text-white">Accept</button><button onClick={() => runOfferAction(() => rejectMarketplaceOffer(offer.id), 'Offer rejected.')} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 text-sm font-semibold text-[#633D29]">Reject</button><button onClick={() => setOfferListing({ listing: { id: offer.listingId, title: offer.listingTitle, askingPrice: offer.askingPrice }, counterOffer: offer })} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 text-sm font-semibold text-[#633D29]">Counteroffer</button></div>}
    {!received && offer.status === 'PENDING_BUYER' && <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => runOfferAction(() => acceptMarketplaceCounter(offer.id), 'Counteroffer accepted. Confirm completion after the exchange.')} className="min-h-9 rounded-lg bg-[#633D29] px-3 text-sm font-semibold text-white">Accept counteroffer</button><button onClick={() => runOfferAction(() => rejectMarketplaceCounter(offer.id), 'Counteroffer rejected.')} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 text-sm font-semibold text-[#633D29]">Reject counteroffer</button></div>}
  </article>

  return <section className="mx-auto min-h-[70vh] w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#633D29] p-6 text-white sm:flex-row sm:items-center">
      <div><p className="text-xs font-semibold uppercase tracking-wide">Campus peer exchange</p><h1 className="mt-1 text-2xl font-extrabold">Second-Hand Student Marketplace</h1><p className="mt-2 text-sm text-white/80">Browse student listings or sell items from your student account.</p></div>
      <button onClick={() => setEditing({})} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#321B12]"><Plus size={17} /> Sell an item</button>
    </div>
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#D8C3AE] bg-white p-4">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => { setOfferPanel(null); setView('all'); setPage(0) }} className={`rounded-lg px-4 py-2 text-sm font-semibold ${offerPanel === null && view === 'all' ? 'bg-[#633D29] text-white' : 'bg-[#F7EFE5]'}`}>Browse listings</button>
        <button onClick={() => { setOfferPanel(null); setView('mine') }} className={`rounded-lg px-4 py-2 text-sm font-semibold ${offerPanel === null && view === 'mine' ? 'bg-[#633D29] text-white' : 'bg-[#F7EFE5]'}`}>My listings ({mine.length})</button>
        <button onClick={() => setOfferPanel('mine')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${offerPanel === 'mine' ? 'bg-[#633D29] text-white' : 'bg-[#F7EFE5]'}`}>My offers</button>
        <button onClick={() => setOfferPanel('received')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${offerPanel === 'received' ? 'bg-[#633D29] text-white' : 'bg-[#F7EFE5]'}`}>Received offers</button>
        <button onClick={() => setOfferPanel('transactions')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${offerPanel === 'transactions' ? 'bg-[#633D29] text-white' : 'bg-[#F7EFE5]'}`}>Transactions</button>
        <button onClick={() => openInbox()} className="rounded-lg bg-[#F7EFE5] px-4 py-2 text-sm font-semibold text-[#633D29]">Messages{conversations.reduce((total, row) => total + row.unreadCount, 0) > 0 ? ` (${conversations.reduce((total, row) => total + row.unreadCount, 0)})` : ''}</button>
      </div>
      {offerPanel === null && <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-48 flex-1"><Search size={16} className="absolute left-3 top-3 text-[#633D29]" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0) }} placeholder="Search listings" className="w-full rounded-lg border border-[#D8C3AE] py-2 pl-9 pr-3 text-sm" /></label>
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(0) }} className="rounded-lg border border-[#D8C3AE] p-2 text-sm"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={condition} onChange={(e) => { setCondition(e.target.value); setPage(0) }} className="rounded-lg border border-[#D8C3AE] p-2 text-sm"><option value="">All conditions</option>{['LIKE_NEW', 'GOOD', 'FAIR', 'POOR'].map((c) => <option key={c} value={c}>{label(c)}</option>)}</select>
      </div>}
    </div>
    {notice && <div role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{notice}</div>}
    {offerPanel !== null ? <section aria-live="polite" className="space-y-4">
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      {offersLoading ? <p role="status" className="py-10 text-center text-[#633D29]">Loading Marketplace activity…</p> : offerPanel === 'mine' ? offers.length ? offers.map((offer) => offerCard(offer, false)) : <p className="rounded-xl border border-[#D8C3AE] bg-white p-10 text-center text-[#633D29]">You have not made any offers yet.</p> : offerPanel === 'received' ? receivedOffers.length ? receivedOffers.map((offer) => offerCard(offer, true)) : <p className="rounded-xl border border-[#D8C3AE] bg-white p-10 text-center text-[#633D29]">No offers have been received on your listings.</p> : transactions.length ? transactions.map((transaction) => {
        const isBuyer = String(user?.id || user?.userId) === String(transaction.buyerId)
        const confirmed = isBuyer ? transaction.buyerConfirmed : transaction.sellerConfirmed
        return <article key={transaction.id} className="rounded-xl border border-[#D8C3AE] bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-[#321B12]">{transaction.listingTitle}</h3><p className="mt-1 text-sm text-[#633D29]">Buyer: {transaction.buyerName} · Seller: {transaction.sellerName}</p></div><span className="rounded-full bg-[#F7EFE5] px-3 py-1 text-xs font-bold text-[#633D29]">{label(transaction.status)}</span></div><p className="mt-2 font-semibold text-[#633D29]">Agreed: ₹{Number(transaction.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p><p className="mt-2 text-xs text-[#715744]">Buyer {transaction.buyerConfirmed ? 'confirmed' : 'not confirmed'} · Seller handover {transaction.sellerConfirmed ? 'verified' : 'not verified'}</p>{transaction.status === 'IN_PROGRESS' ? <>{isBuyer && transaction.sellerConfirmed && !transaction.buyerConfirmed && <p role="status" className="mt-3 rounded-lg bg-[#F7EFE5] p-3 text-sm font-semibold text-[#633D29]">Seller handover verified. Confirm receipt to complete this transaction.</p>}<div className="mt-3 flex flex-wrap gap-2">{isBuyer ? <>{!transaction.buyerConfirmed && transaction.sellerConfirmed && <button onClick={() => runOfferAction(() => confirmMarketplaceTransaction(transaction.id), 'Receipt confirmed. Transaction completed.', true)} className="min-h-9 rounded-lg bg-[#633D29] px-3 text-sm font-semibold text-white">Confirm Received</button>}{!transaction.sellerConfirmed && <button onClick={() => showPickupCode(transaction.id)} className="min-h-9 rounded-lg bg-[#633D29] px-3 text-sm font-semibold text-white">{pickupCodes[transaction.id] ? 'Refresh pickup code' : 'Show pickup code'}</button>}{!transaction.sellerConfirmed && expiredPickupCodes[transaction.id] && <button onClick={() => showPickupCode(transaction.id, true)} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 text-sm font-semibold text-[#633D29]">Regenerate expired code</button>}</> : !transaction.sellerConfirmed && <div className="flex flex-wrap gap-2"><input aria-label="Six-digit pickup code" inputMode="numeric" maxLength={6} value={pickupInputs[transaction.id] || ''} onChange={(event) => setPickupInputs((inputs) => ({ ...inputs, [transaction.id]: event.target.value.replace(/\D/g, '').slice(0, 6) }))} placeholder="6-digit code" className="w-32 rounded-lg border border-[#D8C3AE] px-3 text-sm"/><button disabled={(pickupInputs[transaction.id] || '').length !== 6} onClick={() => verifyPickup(transaction.id)} className="min-h-9 rounded-lg bg-[#633D29] px-3 text-sm font-semibold text-white disabled:opacity-50">Verify Pickup Code</button></div>}<button onClick={() => openTransactionMessages(transaction.id)} className="min-h-9 rounded-lg border border-[#A8795D] px-3 text-sm font-semibold text-[#633D29]">{isBuyer ? "Can't find seller? Contact seller" : 'Message buyer'}</button></div>{isBuyer && pickupCodes[transaction.id] && !transaction.sellerConfirmed && <div className="mt-3 rounded-lg bg-[#F7EFE5] p-3 text-sm text-[#633D29]"><p>Share this code with the seller in person when you collect the item.</p><p className="my-2 font-mono text-2xl font-bold tracking-[0.3em]" aria-label="Pickup verification code">{pickupCodes[transaction.id].code}</p><p>Expires {new Date(pickupCodes[transaction.id].expiresAt).toLocaleString()}</p><button onClick={() => showPickupCode(transaction.id, true)} className="mt-2 underline">Regenerate code</button></div>}<MarketplaceMeetingDetails transaction={transaction} onSave={saveMeetingDetails} /></> : <div className="mt-3"><p className="text-sm font-semibold text-[#633D29]">Pickup verified and receipt confirmed. Transaction completed.</p><button onClick={() => setReviewSeller({ id: transaction.sellerId, name: transaction.sellerName })} className="mt-2 text-sm font-semibold text-[#633D29] underline underline-offset-2">View seller rating &amp; reviews</button>{isBuyer && transaction.buyerConfirmed && transaction.sellerConfirmed && (transaction.reviewSubmitted ? <p className="mt-2 text-sm text-[#715744]">You reviewed this seller.</p> : <button onClick={() => setReviewingTransaction(transaction)} className="mt-3 min-h-9 rounded-lg bg-[#633D29] px-3 text-sm font-semibold text-white">Review Seller</button>)}</div>}</article>
      }) : <p className="rounded-xl border border-[#D8C3AE] bg-white p-10 text-center text-[#633D29]">No Marketplace transactions yet.</p>}
    </section> : error ? <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>{error}</span><button type="button" onClick={load} className="min-h-9 rounded-md border border-red-300 px-3 font-semibold hover:bg-red-100">Retry</button></div> : loading ? <p role="status" className="py-12 text-center text-[#633D29]">Loading listings…</p> : visible.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {visible.map((item) => <article key={item.id} className="overflow-hidden rounded-xl border border-[#D8C3AE] bg-white shadow-sm transition-shadow hover:shadow-md">
        <div className="aspect-video bg-[#F7EFE5]">{item.image ? <img src={item.image} alt={item.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-[#633D29]"><Tag /></div>}</div>
        <div className="space-y-3 p-4"><div className="flex justify-between gap-3"><h2 className="min-w-0 break-words font-bold text-[#321B12]">{item.title}</h2><b className="shrink-0 whitespace-nowrap text-[#633D29]">₹{item.price.toLocaleString('en-IN')}</b></div><p className="line-clamp-3 break-words text-sm text-[#633D29]">{item.description}</p><div className="flex flex-wrap justify-between gap-2 text-xs text-[#633D29]"><span className="break-words">{item.categoryName} · {label(item.condition)}</span><span>{item.postedDate}</span></div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8D5C1] pt-3"><div><span className="flex min-w-0 items-center gap-1 break-words text-sm"><ShieldCheck size={15} className="shrink-0" />{item.sellerDisplayName}</span><SellerRatingBadge sellerId={item.sellerId} onOpen={() => setReviewSeller({ id: item.sellerId, name: item.sellerDisplayName })} /></div>{owned(item) ? <div className="flex flex-wrap gap-2">{item.status === 'AVAILABLE' ? activeTransactionListingIds.some((listingId) => String(listingId) === String(item.id)) ? <div className="rounded-lg bg-[#F7EFE5] p-3 text-sm text-[#633D29]"><p>An accepted offer is in progress. Complete the transaction from the Transactions tab.</p><button onClick={() => setOfferPanel('transactions')} className="mt-2 font-bold underline underline-offset-2">Go to Transactions</button></div> : !transactionsAvailable ? <div className="rounded-lg bg-[#F7EFE5] p-3 text-sm text-[#633D29]"><p>Transaction status could not be verified. Refresh before changing this listing.</p><button onClick={load} className="mt-2 font-bold underline underline-offset-2">Refresh Marketplace</button></div> : <><button onClick={() => setEditing(item)} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 py-1.5 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">Edit</button><button onClick={() => status(item.id, 'SOLD')} className="min-h-9 rounded-lg bg-[#633D29] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#321B12]">Mark sold</button><button onClick={() => status(item.id, 'REMOVED')} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 py-1.5 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">Remove</button></> : <span className="rounded-lg bg-[#F7EFE5] px-3 py-2 text-xs font-semibold text-[#633D29]">{label(item.status)}</span>}</div> : <div className="flex flex-wrap gap-2"><button onClick={() => setOfferListing({ listing: item })} className="min-h-9 rounded-lg bg-[#633D29] px-3 py-2 text-sm font-semibold text-white hover:bg-[#321B12]">Make an Offer</button><button onClick={() => setContacting(item)} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 py-2 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">Contact seller</button></div>}</div></div>
      </article>)}
        </div> : <div className="rounded-xl border border-[#D8C3AE] bg-white p-12 text-center text-[#633D29]">No listings found. Try changing the filters or sell an item.</div>}
    {offerPanel === null && view === 'all' && pages > 1 && <div className="mt-6 flex justify-center gap-3"><button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Previous</button><span className="py-2 text-sm">Page {page + 1} of {pages}</span><button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Next</button></div>}
    <PersistentSellItemModal isOpen={Boolean(editing)} onClose={() => setEditing(null)} onSave={save} editingItem={editing?.id ? editing : null} categories={categories} />
    {contacting && <ContactSellerModal key={user?.id || user?.email || 'guest'} item={pretty(contacting)} isOpen onClose={() => setContacting(null)} onSend={sendListingMessage} />}
    <MarketplaceOfferModal listing={offerListing?.listing} counterOffer={offerListing?.counterOffer} onClose={() => setOfferListing(null)} onSubmit={submitOffer} />
    {reviewingTransaction && <SellerReviewForm transaction={reviewingTransaction} onClose={() => setReviewingTransaction(null)} onSubmit={submitReview} />}
    {reviewSeller && <SellerReviewsPanel sellerId={reviewSeller.id} sellerName={reviewSeller.name} onClose={() => setReviewSeller(null)} />}
    {messagesOpen && <MarketplaceInbox conversations={conversations} selected={activeConversation} messages={conversationMessages} loading={messagesLoading} error={messagesError} onClose={() => setMessagesOpen(false)} onSelect={selectConversation} onSend={sendReply} />}
  </section>
}
