import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { getMarketplaceNotificationUnreadCount, getMarketplaceNotifications, markAllMarketplaceNotificationsRead, markMarketplaceNotificationRead } from '../../api/studentListingsApi'
import { useAuth } from '../../context/AuthContext'

export function MarketplaceNotificationBell({ onOpenTarget }) {
  const { user } = useAuth()
  const [unread, setUnread] = useState(0)
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const student = user?.isLoggedIn && String(user.role || '').toLowerCase().replace('role_', '') === 'student'

  const refreshCount = async () => {
    try { setUnread(await getMarketplaceNotificationUnreadCount()) } catch { /* Keep the bell usable during a temporary network failure. */ }
  }
  useEffect(() => {
    if (!student) return undefined
    refreshCount()
    const timer = window.setInterval(refreshCount, 30000)
    return () => window.clearInterval(timer)
  }, [student])

  const toggle = async () => {
    const next = !open
    setOpen(next)
    setError('')
    if (next) {
      try {
        const [rows, count] = await Promise.all([
          getMarketplaceNotifications(), getMarketplaceNotificationUnreadCount(),
        ])
        setItems(rows)
        setUnread(count)
      } catch (e) { setError(e.message || 'Notifications could not be loaded.') }
    }
  }
  const openItem = async (item) => {
    try {
      if (!item.readAt) {
        await markMarketplaceNotificationRead(item.id)
        setItems((rows) => rows.map((row) => row.id === item.id ? { ...row, readAt: new Date().toISOString() } : row))
        setUnread((count) => Math.max(0, count - 1))
      }
      setOpen(false)
      onOpenTarget?.({ targetType: item.targetType, targetId: item.targetId })
    } catch (e) { setError(e.message || 'The notification could not be opened.') }
  }
  const markAllRead = async () => {
    try {
      await markAllMarketplaceNotificationsRead()
      setItems((rows) => rows.map((row) => ({ ...row, readAt: row.readAt || new Date().toISOString() })))
      setUnread(0)
    } catch (e) { setError(e.message || 'Notifications could not be marked read.') }
  }

  if (!student) return null
  return <div className="relative">
    <button type="button" onClick={toggle} aria-label={`Notifications, ${unread} unread`} aria-expanded={open} className="relative grid h-10 w-10 place-items-center rounded-lg border border-[#D8C3AE] bg-[#F7EFE5] text-[#321B12] hover:bg-[#E8D5C1]"><Bell className="h-4 w-4" />{unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#633D29] px-1 text-[10px] font-bold text-white">{unread > 99 ? '99+' : unread}</span>}</button>
    {open && <section className="fixed left-2 right-2 top-16 z-[70] max-h-[calc(100vh-5rem)] overflow-hidden rounded-xl border border-[#D8C3AE] bg-white text-[#321B12] shadow-xl md:absolute md:left-auto md:right-0 md:top-12 md:w-[22rem]" aria-label="Marketplace notifications"><header className="flex items-center justify-between gap-2 border-b border-[#E8D5C1] p-3"><strong className="text-sm">Notifications</strong>{unread > 0 && <button onClick={markAllRead} className="shrink-0 text-xs font-semibold text-[#633D29] underline">Mark all read</button>}</header>{error && <p role="alert" className="break-words p-3 text-xs text-red-700">{error}</p>}{items.length ? <ul className="max-h-[65vh] overflow-y-auto">{items.map((item) => <li key={item.id}><button onClick={() => openItem(item)} className={`w-full border-b border-[#F0E5DA] p-3 text-left hover:bg-[#F7EFE5] ${item.readAt ? '' : 'bg-[#F7EFE5]/70'}`}><span className="flex min-w-0 items-start gap-2"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.readAt ? 'bg-transparent' : 'bg-[#A8795D]'}`} /><span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]"><strong className="block text-sm">{item.title}</strong><span className="mt-0.5 block text-xs text-[#633D29]">{item.message}</span><time className="mt-1 block text-[10px] text-[#715744]" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time></span></span></button></li>)}</ul> : !error ? <p className="p-5 text-sm text-[#633D29]">No notifications yet.</p> : null}</section>}
  </div>
}
