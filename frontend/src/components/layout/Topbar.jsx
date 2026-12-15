import { useMemo, useState } from 'react'
import Icon from '../Icon'
import Avatar from '../ui/Avatar'
import { NAV_ITEMS, ROLE_META } from '../../config/navigation'

export default function Topbar({ role, current, onMenu, onToggleSidebar, user, onLogout, onNavigate }) {
  const meta = ROLE_META[role]
  const accountName = user?.fullName || user?.name || user?.email || 'Admin'
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const matches = useMemo(() => NAV_ITEMS[role].filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase())), [role, query])
  function choose(item) { onNavigate?.(item.tab); setQuery(''); setFocused(false) }
  return <header className="topbar">
    <button type="button" className="btn-icon topbar-menu" onClick={onMenu} aria-label="Open navigation"><Icon name="menu" size={20} /></button>
    <button type="button" className="btn-icon topbar-collapse" onClick={onToggleSidebar} aria-label="Collapse or expand sidebar"><Icon name="menu" size={18} /></button>
    <div className="breadcrumb"><span className="crumb-role">{meta.crumb}</span><span className="crumb-sep" aria-hidden="true">/</span><span className="breadcrumb-current">{current?.label || 'Overview'}</span></div>
    <div className="topbar-spacer" />
    <div className="topbar-search"><Icon name="search" size={16} /><input value={query} aria-label={`Search ${meta.crumb.toLowerCase()} sections`} placeholder="Find a section" onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 120)} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && matches[0]) choose(matches[0]); if (event.key === 'Escape') { setQuery(''); setFocused(false) } }} />{focused && query && matches.length ? <div className="topbar-search-results" role="listbox">{matches.map((item) => <button key={item.path} type="button" role="option" onMouseDown={(event) => event.preventDefault()} onClick={() => choose(item)}><Icon name={item.icon} size={15} />{item.label}</button>)}</div> : null}</div>
    <div className="topbar-user"><Avatar name={accountName} size="sm" tone="teal" /><div className="topbar-user-meta"><span className="topbar-user-name">{accountName}</span><span className="topbar-user-role">{meta.label}</span></div></div>
    <button type="button" className="topbar-logout" onClick={onLogout}>Sign out</button>
  </header>
}
