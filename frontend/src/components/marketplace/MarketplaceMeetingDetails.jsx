import { useState } from 'react'
import { MARKETPLACE_MEETING_LOCATION_MAX_LENGTH, normalizeMarketplaceMeetingLocation, marketplaceMeetingLocationLength } from './marketplaceMeetingLocation.js'

const asLocalInput = (value) => {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function MarketplaceMeetingDetails({ transaction, onSave }) {
  const [editing, setEditing] = useState(false)
  const [location, setLocation] = useState(transaction.meetingLocation || '')
  const [meetingAt, setMeetingAt] = useState(asLocalInput(transaction.meetingAt))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const save = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const meetingLocation = normalizeMarketplaceMeetingLocation(location)
      setBusy(true)
      const updated = await onSave(transaction.id, {
        meetingLocation,
        meetingAt: meetingAt || null,
      })
      setLocation(updated.meetingLocation || '')
      setMeetingAt(asLocalInput(updated.meetingAt))
      setEditing(false)
    } catch (e) {
      setError(e.message || 'Meeting details could not be saved.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="mt-3 rounded-lg border border-[#E8D5C1] bg-[#F7EFE5] p-3">
    <p className="text-sm font-semibold text-[#633D29]">{transaction.meetingLocation || transaction.meetingAt ? 'Agreed Marketplace meeting details' : 'No Marketplace meeting details set yet'}</p>
    {(transaction.meetingLocation || transaction.meetingAt) && <p className="mt-1 text-xs text-[#633D29]">{transaction.meetingLocation || 'Location not set'}{transaction.meetingAt ? ` · ${new Date(transaction.meetingAt).toLocaleString()}` : ''}</p>}
    {!editing ? <button onClick={() => setEditing(true)} className="mt-2 text-xs font-semibold text-[#633D29] underline underline-offset-2">{transaction.meetingLocation || transaction.meetingAt ? 'Update meeting details' : 'Add meeting details'}</button> : <form onSubmit={save} className="mt-3 space-y-2"><label className="block text-xs font-semibold text-[#321B12]">Agreed Marketplace meeting location<input required maxLength={MARKETPLACE_MEETING_LOCATION_MAX_LENGTH} value={location} onChange={(event) => setLocation(event.target.value)} className="mt-1 w-full rounded border border-[#D8C3AE] bg-white p-2 text-sm font-normal" placeholder="Classroom 204, library, common room, canteen…" /></label><p className="text-right text-[11px] text-[#715744]">{marketplaceMeetingLocationLength(location)}/{MARKETPLACE_MEETING_LOCATION_MAX_LENGTH}</p><label className="block text-xs font-semibold text-[#321B12]">Meeting date and time<input type="datetime-local" value={meetingAt} onChange={(event) => setMeetingAt(event.target.value)} className="mt-1 w-full rounded border border-[#D8C3AE] bg-white p-2 text-sm font-normal" /></label>{error && <p role="alert" className="text-xs text-red-700">{error}</p>}<div className="flex gap-2"><button disabled={busy} className="rounded bg-[#633D29] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{busy ? 'Saving…' : 'Save details'}</button><button type="button" onClick={() => { setEditing(false); setError('') }} className="rounded border border-[#D8C3AE] px-3 py-1.5 text-xs text-[#633D29]">Cancel</button></div></form>}
  </div>
}
