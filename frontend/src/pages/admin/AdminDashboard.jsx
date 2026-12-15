import Avatar from '../../components/ui/Avatar'
import Badge, { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { EmptyState, ErrorState, PageSkeleton } from '../../components/ui/StateViews'
import Icon from '../../components/Icon'
import { useAppData } from '../../context/useAppData'
import { formatNumber, formatRelativeTime } from '../../utils/format'

const ACTIVITY_ICONS = {
  vendor_registered: 'store', vendor_approved: 'userCheck', vendor_rejected: 'alert',
  product_created: 'package', product_updated: 'package', product_deleted: 'package',
  order_created: 'bag', order_status_changed: 'bag', user_activated: 'users', user_deactivated: 'users',
}

export default function AdminDashboard({ navigate }) {
  const { users, vendors, products, orders, activities, adminResources, reload } = useAppData()
  const students = users.filter((user) => user.role === 'student')
  const vendorAccounts = users.filter((user) => user.role === 'vendor')
  const pending = vendors.filter((vendor) => vendor.status === 'Pending')
  const approved = vendors.filter((vendor) => vendor.status === 'Approved')
  const rejected = vendors.filter((vendor) => vendor.status === 'Rejected')
  const activeProducts = products.filter((product) => product.active).length

  return <div className="page">
    <PageHeader title="Admin dashboard" subtitle="A live snapshot of CollegeCart records and recent platform activity." actions={pending.length ? <Button variant="primary" icon="userCheck" onClick={() => navigate('/admin/vendors')}>Review applications ({pending.length})</Button> : null} />
    <section className="stat-grid stat-grid--4 admin-dashboard-summary" aria-label="Platform totals">
      <StatCard label="User accounts" value={resourceValue(adminResources.users, users.length)} hint={adminResources.users.error ? 'User data unavailable' : students.length + ' students · ' + vendorAccounts.length + ' vendors'} />
      <StatCard label="Vendor profiles" value={resourceValue(adminResources.vendors, vendors.length)} hint={adminResources.vendors.error ? 'Vendor data unavailable' : approved.length + ' approved · ' + pending.length + ' pending'} />
      <StatCard label="Products" value={resourceValue(adminResources.products, products.length)} hint={adminResources.products.error ? 'Product data unavailable' : activeProducts + ' active listings'} />
      <StatCard label="Orders" value={resourceValue(adminResources.orders, orders.length)} hint={adminResources.orders.error ? 'Order data unavailable' : 'Checkout orders returned by the admin API'} />
    </section>
    <div className="dashboard-grid">
      <section className="card" aria-label="Vendor application summary">
        <div className="card-head"><div className="card-head-main"><h2 className="card-title">Vendor applications</h2><p className="card-subtitle">Current approval status from vendor records.</p></div><Button variant="secondary" size="sm" onClick={() => navigate('/admin/vendors')}>Manage vendors</Button></div>
        <div className="admin-vendor-statuses"><div><StatusBadge status="Pending" kind="vendor" /><strong>{pending.length}</strong></div><div><StatusBadge status="Approved" kind="vendor" /><strong>{approved.length}</strong></div><div><StatusBadge status="Rejected" kind="vendor" /><strong>{rejected.length}</strong></div></div>
        {adminResources.vendors.loading ? <PageSkeleton /> : adminResources.vendors.error ? <ErrorState message={adminResources.vendors.error} onRetry={() => reload('vendors')} /> : pending.length ? <ul className="approval-list">{pending.slice(0, 4).map((vendor) => <li className="approval-row" key={vendor.id}><Avatar name={vendor.ownerName} /><div className="approval-main"><div className="approval-shop">{vendor.shopName}</div><div className="approval-meta"><span>{vendor.ownerName}</span><span>{vendor.description || 'No description provided'}</span></div></div><Button size="sm" variant="secondary" className="approval-action" onClick={() => navigate('/admin/vendors')}>Review</Button></li>)}</ul> : <EmptyState compact title="No pending applications" message="New vendor applications will appear here." />}
        {pending.length > 4 && <div className="card-foot"><span>{pending.length - 4} more waiting</span><Button variant="ghost" size="sm" onClick={() => navigate('/admin/vendors')}>View queue</Button></div>}
      </section>
      <section className="card" aria-label="Recent admin activity">
        <div className="card-head"><div className="card-head-main"><h2 className="card-title">Recent activity</h2><p className="card-subtitle">Latest saved platform events.</p></div><div className="card-head-actions"><Badge tone="neutral">{activities.length} records</Badge><Button variant="ghost" size="sm" icon="refresh" onClick={reload}>Refresh</Button></div></div>
        {adminResources.activities.loading ? <PageSkeleton /> : adminResources.activities.error ? <ErrorState message={adminResources.activities.error} onRetry={() => reload('activities')} /> : activities.length ? <div className="activity-list">{activities.slice(0, 6).map((activity) => <div className="activity-item" key={activity.id}><span className="activity-icon"><Icon name={ACTIVITY_ICONS[activity.type] || 'info'} size={15} /></span><div className="activity-body"><div className="activity-title">{activity.description || activity.title || 'Activity recorded'}</div><div className="activity-time">{activity.createdAt ? formatRelativeTime(activity.createdAt) : 'Time unavailable'}{activity.actorName ? ' · ' + activity.actorName : ''}</div></div></div>)}</div> : <EmptyState compact title="No activity recorded" message="Saved platform actions will appear here." />}
        <div className="card-foot"><span>Activity history is stored by the backend.</span><Button variant="ghost" size="sm" onClick={() => navigate('/admin/activity')}>Open activity log</Button></div>
      </section>
    </div>
  </div>
}

function resourceValue(resource, value) {
  if (resource.loading) return '…'
  if (resource.error) return 'Unavailable'
  return formatNumber(value)
}
