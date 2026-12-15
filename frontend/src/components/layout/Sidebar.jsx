import Icon from '../Icon'
import Avatar from '../ui/Avatar'
import { NAV_ITEMS, ROLE_META } from '../../config/navigation'

export default function Sidebar({ role, path, open, onClose, badges = {}, user, onNavigate, collapsed = false }) {
  const meta = ROLE_META[role]
  const accountName = user?.fullName || user?.name || user?.email || 'Admin'
  return (
    <aside className={`sidebar ${open ? 'is-open' : ''} ${collapsed ? 'is-collapsed' : ''}`.trim()} aria-label={`${meta.crumb} navigation`}>
      <div className="sidebar-brand"><span className="brand-mark"><Icon name="bag" size={20} /></span><div className="brand-text"><span className="brand-name">CollegeCart</span><span className="brand-sub">Campus marketplace</span></div></div>
      <div className="sidebar-role-wrap"><span className="sidebar-role"><span className="role-dot" aria-hidden="true" />{meta.label}</span></div>
      <nav className="sidebar-nav" aria-label={`${meta.crumb} menu`}><span className="nav-label">Workspace</span>{NAV_ITEMS[role].map((item) => <button key={item.path} type="button" className={`nav-link ${path === item.path ? 'is-active' : ''}`.trim()} aria-current={path === item.path ? 'page' : undefined} onClick={() => { onNavigate?.(item.tab); onClose?.() }} title={item.description}><Icon name={item.icon} size={18} /><span>{item.label}</span>{badges[item.path] ? <span className="nav-count">{badges[item.path]}</span> : null}</button>)}</nav>
      <div className="sidebar-footer"><div className="account-card"><Avatar name={accountName} size="sm" tone="teal" /><div className="account-meta"><span className="account-name">{accountName}</span><span className="account-role">{meta.label}</span></div></div></div>
    </aside>
  )
}
