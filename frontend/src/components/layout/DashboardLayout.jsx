import { useEffect, useState } from 'react'
import { NAV_ITEMS } from '../../config/navigation'
import { useAppData } from '../../context/useAppData'
import { useAuth } from '../../context/AuthContext'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function DashboardLayout({ role, path, children, onNavigate, onLogout }) {
  const [navOpen, setNavOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const { vendors, loading, adminResources } = useAppData()
  const { user } = useAuth()

  useEffect(() => {
    if (!navOpen) return undefined
    const handleKeyDown = (event) => { if (event.key === 'Escape') setNavOpen(false) }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [navOpen])

  const pendingCount = loading || adminResources.vendors.loading || adminResources.vendors.error
    ? 0 : vendors.filter((vendor) => vendor.status === 'Pending').length
  const badges = role === 'admin' ? { '/admin/vendors': pendingCount } : {}
  const current = NAV_ITEMS[role].find((item) => item.path === path)

  return (
    <div className={`app-shell role-${role} ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar role={role} path={path} user={user} onNavigate={onNavigate} onLogout={onLogout} collapsed={collapsed} open={navOpen} onClose={() => setNavOpen(false)} badges={badges} />
      {navOpen ? <button type="button" className="nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} /> : null}
      <div className="app-main">
        <Topbar role={role} current={current} user={user} onMenu={() => setNavOpen(true)} onToggleSidebar={() => setCollapsed((value) => !value)} onLogout={onLogout} onNavigate={onNavigate} />
        <main className="app-content" id="main-content">{children}</main>
        <footer className="app-footer">CollegeCart · {role === 'admin' ? 'Administration' : 'Vendor workspace'}</footer>
      </div>
    </div>
  )
}
