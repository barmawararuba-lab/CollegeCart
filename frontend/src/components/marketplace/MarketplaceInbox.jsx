import { useState } from 'react'

export function MarketplaceInbox({ conversations, selected, messages, loading, error,
  onClose, onSelect, onSend }) {
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const submit = async (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setSending(true)
    setSendError('')
    try {
      await onSend(selected.id, text)
      setDraft('')
    } catch (e) {
      setSendError(e.message || 'Your message could not be saved.')
    } finally {
      setSending(false)
    }
  }
  return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3 sm:p-6" role="presentation">
    <section role="dialog" aria-modal="true" aria-labelledby="marketplace-inbox-title" className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#D8C3AE] bg-[#F7EFE5] text-[#321B12] shadow-2xl">
      <header className="flex items-center justify-between border-b border-[#E8D5C1] bg-white px-5 py-4"><div><h2 id="marketplace-inbox-title" className="text-xl font-bold">Marketplace Messages</h2><p className="mt-1 text-xs text-[#633D29]">Private conversations between listing participants</p></div><button onClick={onClose} className="rounded-lg border border-[#D8C3AE] px-3 py-2 text-sm font-semibold text-[#633D29]">Close</button></header>
      <div className="grid min-h-0 flex-1 md:grid-cols-[18rem_1fr]">
        <aside className="max-h-48 overflow-y-auto border-b border-[#E8D5C1] bg-white md:max-h-none md:border-b-0 md:border-r" aria-label="Conversations">
          {conversations.length ? conversations.map((conversation) => <button key={conversation.id} onClick={() => onSelect(conversation)} className={`block w-full border-b border-[#F0E5DA] p-4 text-left hover:bg-[#F7EFE5] ${selected?.id === conversation.id ? 'bg-[#E8D5C1]/60' : ''}`}><span className="flex items-center justify-between gap-2"><strong className="truncate text-sm">{conversation.otherParticipantName}</strong>{conversation.unreadCount > 0 && <span className="rounded-full bg-[#633D29] px-2 py-0.5 text-xs font-bold text-white">{conversation.unreadCount}</span>}</span><span className="mt-1 block truncate text-xs text-[#633D29]">{conversation.listingTitle}</span><span className="mt-1 block truncate text-xs text-[#715744]">{conversation.lastMessage || 'No messages yet'}</span></button>) : <p className="p-5 text-sm text-[#633D29]">No conversations yet.</p>}
        </aside>
        <div className="flex min-h-0 flex-1 flex-col">
          {selected ? <><div className="border-b border-[#E8D5C1] bg-white px-5 py-3"><h3 className="font-bold">{selected.otherParticipantName}</h3><p className="text-xs text-[#633D29]">Listing: {selected.listingTitle}</p>{selected.transactionId && <p className="text-xs text-[#633D29]">Marketplace transaction #{selected.transactionId}</p>}</div>
            {error && <p role="alert" className="m-3 rounded-lg bg-red-50 p-3 text-xs text-red-800">{error}</p>}
            <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">{loading ? <p className="text-sm text-[#633D29]">Loading messages…</p> : messages.length ? messages.map((message) => <div key={message.id} className={`flex ${message.ownMessage ? 'justify-end' : 'justify-start'}`}><article className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${message.ownMessage ? 'bg-[#633D29] text-white' : 'border border-[#E8D5C1] bg-white text-[#321B12]'}`}><p className="mb-1 text-[11px] font-semibold opacity-80">{message.ownMessage ? 'You' : message.senderName}</p><p className="whitespace-pre-wrap break-words">{message.text}</p><time className="mt-2 block text-right text-[10px] opacity-75" dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time></article></div>) : <p className="text-sm text-[#633D29]">No messages yet. Start the conversation below.</p>}</div>
            <form onSubmit={submit} className="border-t border-[#E8D5C1] bg-white p-3"><label className="sr-only" htmlFor="marketplace-message">Write a message</label><div className="flex items-end gap-2"><textarea id="marketplace-message" value={draft} maxLength={2000} rows={2} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" className="min-w-0 flex-1 resize-y rounded-lg border border-[#D8C3AE] p-3 text-sm" /><button disabled={sending || !draft.trim()} className="rounded-lg bg-[#633D29] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{sending ? 'Sending…' : 'Send'}</button></div><div className="mt-1 flex justify-between text-xs text-[#715744]">{sendError ? <p role="alert" className="text-red-700">{sendError}</p> : <span>Messages are saved to your conversation.</span>}<span>{draft.length}/2000</span></div></form>
          </> : <div className="grid flex-1 place-items-center p-8 text-center text-sm text-[#633D29]">Select a conversation to view messages.</div>}
        </div>
      </div>
    </section>
  </div>
}
