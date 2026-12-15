import { useEffect, useState } from 'react'
import { uploadListingImage } from '../../api/studentListingsApi'
import { useAuth } from '../../context/AuthContext'

const conditions = ['LIKE_NEW', 'GOOD', 'FAIR', 'POOR']
const conditionLabel = (value) => value.replace('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())

export function PersistentSellItemModal({ isOpen, onClose, onSave, editingItem, categories }) {
  const { user } = useAuth()
  const [form, setForm] = useState({ title: '', description: '', askingPrice: '', categoryId: '', condition: 'GOOD', imageUrls: [] })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setForm(editingItem ? {
      title: editingItem.title,
      description: editingItem.description,
      askingPrice: String(editingItem.askingPrice),
      categoryId: String(editingItem.categoryId),
      condition: editingItem.condition,
      imageUrls: editingItem.imageUrls || [],
    } : { title: '', description: '', askingPrice: '', categoryId: String(categories[0]?.id || ''), condition: 'GOOD', imageUrls: [] })
    setError('')
  }, [isOpen, editingItem, categories])

  if (!isOpen) return null
  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }))
  const upload = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (form.imageUrls.length + files.length > 3) { setError('A listing can have at most three images.'); return }
    setBusy(true)
    setError('')
    try {
      const urls = await Promise.all(files.map(uploadListingImage))
      setForm((previous) => ({ ...previous, imageUrls: [...previous.imageUrls, ...urls] }))
    } catch (uploadError) { setError(uploadError.message) } finally { setBusy(false) }
  }
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      await onSave({ ...form, askingPrice: Number(form.askingPrice), categoryId: Number(form.categoryId) }, editingItem)
      onClose()
    } catch (saveError) { setError(saveError.message || 'Could not save this listing.') } finally { setBusy(false) }
  }

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
    <form onSubmit={submit} onClick={(event) => event.stopPropagation()} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-[#D8C3AE] bg-[#FFFCF8] p-5 shadow-xl sm:p-7">
      <h2 className="text-xl font-bold text-[#321B12]">{editingItem ? 'Edit your listing' : 'Sell an item'}</h2>
      <p className="text-sm text-[#633D29]">Listing as {user?.fullName || user?.name || 'student'}</p>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <label className="block text-sm font-semibold text-[#321B12]">Item name<input required minLength="3" maxLength="100" value={form.title} onChange={(e) => set('title', e.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-[#CDB7A2] bg-white px-3 py-2 font-normal outline-none focus:border-[#633D29] focus:ring-2 focus:ring-[#633D29]/15" /></label>
      <label className="block text-sm font-semibold text-[#321B12]">Description<textarea required maxLength="2000" value={form.description} onChange={(e) => set('description', e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#CDB7A2] bg-white px-3 py-2 font-normal outline-none focus:border-[#633D29] focus:ring-2 focus:ring-[#633D29]/15" rows="4" /></label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#321B12]">Category<select required value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-[#CDB7A2] bg-white px-3 py-2 font-normal outline-none focus:border-[#633D29] focus:ring-2 focus:ring-[#633D29]/15"><option value="">Choose</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label className="text-sm font-semibold text-[#321B12]">Condition<select value={form.condition} onChange={(e) => set('condition', e.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-[#CDB7A2] bg-white px-3 py-2 font-normal outline-none focus:border-[#633D29] focus:ring-2 focus:ring-[#633D29]/15">{conditions.map((value) => <option key={value} value={value}>{conditionLabel(value)}</option>)}</select></label>
      </div>
      <label className="block text-sm font-semibold text-[#321B12]">Price (₹)<input type="number" required min="0.01" step="0.01" value={form.askingPrice} onChange={(e) => set('askingPrice', e.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-[#CDB7A2] bg-white px-3 py-2 font-normal outline-none focus:border-[#633D29] focus:ring-2 focus:ring-[#633D29]/15" /></label>
      <label className="block text-sm font-semibold">Photos (up to 3, max 5 MB each)<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={upload} disabled={busy || form.imageUrls.length >= 3} className="mt-1 block w-full text-sm" /></label>
      <div className="flex flex-wrap gap-2">{form.imageUrls.map((url, index) => <div key={url} className="relative"><img src={url} alt={`Listing photo ${index + 1}`} className="h-16 w-16 rounded object-cover" /><button type="button" onClick={() => set('imageUrls', form.imageUrls.filter((_, i) => i !== index))} aria-label="Remove photo" className="absolute -right-2 -top-2 rounded-full bg-white px-2 shadow">×</button></div>)}</div>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row"><button type="button" onClick={onClose} className="min-h-10 flex-1 rounded-lg border border-[#CDB7A2] px-4 py-2 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#633D29]/25">Cancel</button><button disabled={busy || !categories.length} className="min-h-10 flex-1 rounded-lg bg-[#633D29] px-4 py-2 text-sm font-semibold text-white hover:bg-[#321B12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#633D29]/25 disabled:cursor-wait disabled:opacity-60">{busy ? 'Saving…' : editingItem ? 'Save changes' : 'Publish listing'}</button></div>
    </form>
  </div>
}
