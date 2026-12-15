
import { useMemo, useState } from 'react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import PageHeader from '../../components/ui/PageHeader'
import SearchInput from '../../components/ui/SearchInput'
import { EmptyState, ErrorState, PageSkeleton } from '../../components/ui/StateViews'
import { useAppData } from '../../context/useAppData'
import { useToast } from '../../context/useToast'
import { useAuth } from '../../context/AuthContext'
import { formatRelativeTime } from '../../utils/format'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

const RESOURCE_DEPENDENCIES = {
  'admin-students': ['users'],
  'admin-users': ['users'],
  'admin-vendor-directory': ['vendors'],
  'admin-products': ['products'],
  'admin-orders': ['orders'],
  'admin-analytics': ['users', 'vendors', 'products', 'orders'],
  'admin-activity': ['activities'],
}

const TITLES = {
  'admin-students': ['Students', 'Student accounts registered with CollegeCart.'],
  'admin-users': ['Users', 'User accounts, roles and account status returned by the admin API.'],
  'admin-vendor-directory': ['Vendors', 'Vendor profiles and their current approval status.'],
  'admin-products': ['Products', 'All products registered on CollegeCart.'],
  'admin-orders': ['Orders', 'Orders placed through CollegeCart.'],
  'admin-analytics': ['Analytics & reports', 'Summaries derived from registered user and vendor records.'],
  'admin-activity': ['Activity log', 'Persistent history of important CollegeCart actions.'],
  'admin-settings': ['Settings', 'Administrator account details and workspace access.'],
}

export default function AdminSectionPage({ tab }) {
  const { users, vendors, products, orders, activities, adminResources, reload, setUserActive } = useAppData()
  const { toast } = useToast()
  const { user: sessionUser } = useAuth()
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [orderStatus, setOrderStatus] = useState('all')
  const [deactivateTarget, setDeactivateTarget] = useState(null)
  const title = TITLES[tab] || ['Administration', '']

  const students = users.filter((user) => user.role === 'student')
  const vendorUsers = users.filter((user) => user.role === 'vendor')

  const visibleUsers = useMemo(() => {
    const source = tab === 'admin-students' ? students : users
    const term = search.trim().toLowerCase()
    return source.filter((user) =>
      (!term || `${user.name} ${user.email}`.toLowerCase().includes(term)) &&
      (filter === 'all' || (filter === 'active' ? user.active : !user.active))
    )
  }, [tab, students, users, search, filter])

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter((product) =>
      !term || `${product.name || ''} ${product.category || ''}`.toLowerCase().includes(term)
    )
  }, [products, search])

  const visibleOrders = useMemo(() => {
    const term = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesSearch = !term || (String(order.orderNumber || order.id || '') + ' ' + (order.paymentMethod || '')).toLowerCase().includes(term)
      const matchesStatus = orderStatus === 'all' || (order.vendorOrders || []).some((vendorOrder) => vendorOrder.status === orderStatus)
      return matchesSearch && matchesStatus
    })
  }, [orders, search, orderStatus])

  const visibleActivities = useMemo(() => {
    const term = search.trim().toLowerCase()
    return activities.filter((activity) =>
      !term || `${activity.type || ''} ${activity.title || ''} ${activity.actorName || ''} ${activity.actorEmail || ''} ${activity.relatedUserName || ''} ${activity.relatedUserEmail || ''}`
        .toLowerCase()
        .includes(term)
    )
  }, [activities, search])

  async function saveUserStatus(user, active) {
    setBusyId(user.id)
    try {
      await setUserActive(user.id, active)
      toast.success(`Account ${active ? 'activated' : 'deactivated'}.`)
      if (!active) setDeactivateTarget(null)
    } catch (requestError) {
      toast.error(requestError.message || 'Could not update account status.')
    } finally {
      setBusyId(null)
    }
  }

  function toggleStatus(user) {
    if (user.active) setDeactivateTarget(user)
    else void saveUserStatus(user, true)
  }

  const requiredResources = RESOURCE_DEPENDENCIES[tab] || []
  const loadingResource = requiredResources.find((name) => adminResources[name].loading)
  if (loadingResource) return <PageSkeleton />
  const failedResource = requiredResources.find((name) => adminResources[name].error)
  if (failedResource) return <ErrorState message={adminResources[failedResource].error} onRetry={() => reload(failedResource)} />

  return <div className="page admin-section-page">
    <PageHeader
      title={title[0]}
      subtitle={title[1]}
      actions={tab === 'admin-activity' ? (
        <Button variant="secondary" icon="refresh" onClick={reload}>Refresh activity</Button>
      ) : null}
    />

    {tab === 'admin-students' || tab === 'admin-users' ? <>
      <div className="admin-toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder={tab === 'admin-users' ? 'Search users by name or email' : 'Search students by name or email'} ariaLabel={tab === 'admin-users' ? 'Search users' : 'Search students'} />
        <div className="admin-filter" role="group" aria-label="Filter by account status">
          {['all', 'active', 'inactive'].map((item) => <button key={item} className={filter === item ? 'is-active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}
        </div>
      </div>
      <div className="card">
        <div className="admin-table-wrap">
          <table className="table table-stacked">
            <thead><tr><th>{tab === 'admin-users' ? 'User' : 'Student'}</th><th>Contact</th>{tab === 'admin-users' ? <th>Role</th> : null}<th>Joined</th><th>Status</th><th className="align-right">Action</th></tr></thead>
            <tbody>
              {visibleUsers.map((person) => <tr key={person.id}>
                <td data-label="Student"><div className="identity-cell"><Avatar name={person.name} /><div className="identity-text"><div className="cell-main">{person.name}</div><div className="cell-sub">Account #{person.id}</div></div></div></td>
                <td data-label="Contact"><div className="cell-main">{person.email}</div><div className="cell-sub">{person.phoneNumber || 'Phone not provided'}</div></td>
                {tab === 'admin-users' ? <td data-label="Role"><Badge tone="neutral">{person.role}</Badge></td> : null}
                <td data-label="Joined">{person.createdAt ? new Date(person.createdAt).toLocaleDateString() : 'Date unavailable'}</td>
                <td data-label="Status"><Badge tone={person.active ? 'success' : 'neutral'}>{person.active ? 'Active' : 'Inactive'}</Badge></td>
                <td className="table-actions"><Button size="sm" variant={person.active ? 'secondary' : 'primary'} disabled={busyId === person.id || (person.active && person.role === 'admin' && person.id === sessionUser?.id)} title={person.active && person.role === 'admin' && person.id === sessionUser?.id ? 'You cannot deactivate your own admin account.' : undefined} onClick={() => toggleStatus(person)}>{busyId === person.id ? 'Saving…' : person.active ? 'Deactivate' : 'Activate'}</Button>{person.active && person.role === 'admin' && person.id === sessionUser?.id ? <span className="cell-sub">Your admin account cannot be deactivated here.</span> : null}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        {visibleUsers.length === 0 && <EmptyState title={tab === 'admin-users' ? 'No users found' : 'No students found'} message={search ? 'Try a different search.' : 'No accounts were returned by the backend.'} />}
      </div>
    </> : null}

    {tab === 'admin-vendor-directory' ? <div className="card">
      <div className="admin-table-wrap">
        <table className="table table-stacked">
          <thead><tr><th>Vendor</th><th>Contact</th><th>Location</th><th>Status</th></tr></thead>
          <tbody>
            {vendors.map((vendor) => <tr key={vendor.id}>
              <td data-label="Vendor"><div className="identity-cell"><Avatar name={vendor.ownerName} /><div className="identity-text"><div className="cell-main">{vendor.shopName}</div><div className="cell-sub">{vendor.ownerName}</div></div></div></td>
              <td data-label="Contact"><div className="cell-main">{vendor.email}</div><div className="cell-sub">{vendor.phoneNumber || 'Phone not provided'}</div></td>
              <td data-label="Location">{vendor.campusLocation}</td>
              <td data-label="Status"><Badge tone={vendor.status === 'Approved' ? 'success' : vendor.status === 'Rejected' ? 'danger' : 'warning'}>{vendor.status}</Badge></td>
            </tr>)}
          </tbody>
        </table>
      </div>
      {!vendors.length && <EmptyState title="No vendor profiles" message="The backend returned no vendor profiles." />}
    </div> : null}

    {tab === 'admin-products' ? <>
      <div className="admin-toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder="Search products by name or category" ariaLabel="Search products" />
      </div>
      <div className="card">
        <div className="admin-table-wrap">
          <table className="table table-stacked">
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead>
            <tbody>
              {visibleProducts.map((product) => <tr key={product.id}>
                <td data-label="Product"><div className="cell-main">{product.name || 'Unnamed product'}</div><div className="cell-sub">Product #{product.id}</div></td>
                <td data-label="Category">{product.category || 'Uncategorized'}</td>
                <td data-label="Price">₹{Number(product.price || 0).toLocaleString('en-IN')}</td>
                <td data-label="Stock">{product.stock ?? '—'}</td>
                <td data-label="Status"><Badge tone={product.active ? 'success' : 'neutral'}>{product.active ? 'Active' : 'Inactive'}</Badge></td>
              </tr>)}
            </tbody>
          </table>
        </div>
        {!visibleProducts.length && <EmptyState title="No products found" message={search ? 'Try a different search.' : 'No products have been returned by the backend.'} />}
      </div>
    </> : null}

    {tab === 'admin-orders' ? <>
      <div className="admin-toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder="Search orders by number or payment method" ariaLabel="Search orders" />
        <select className="select admin-status-select" value={orderStatus} onChange={(event) => setOrderStatus(event.target.value)} aria-label="Filter orders by status">
          <option value="all">All statuses</option>
          {['PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED'].map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
        </select>
      </div>
      <div className="card">
        <div className="admin-table-wrap">
          <table className="table table-stacked">
            <thead><tr><th>Order</th><th>Date</th><th>Vendors</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
            <tbody>
              {visibleOrders.map((order) => <tr key={order.id}>
                <td data-label="Order"><div className="cell-main">{order.orderNumber || `Order #${order.id}`}</div><div className="cell-sub">ID: {order.id}</div></td>
                <td data-label="Date">{order.placedAt ? new Date(order.placedAt).toLocaleDateString() : 'Date unavailable'}</td>
                <td data-label="Vendors">{order.vendorOrders?.length ?? 0}</td>
                <td data-label="Status"><div className="admin-order-statuses">{(order.vendorOrders || []).map((vendorOrder) => { const status = String(vendorOrder.status || '').toUpperCase(); const tone = status === 'COMPLETED' ? 'success' : status === 'CANCELLED' ? 'danger' : status === 'PENDING' ? 'warning' : 'primary'; return <Badge key={vendorOrder.id} tone={tone}>{status ? status.replaceAll('_', ' ') : 'Unavailable'}</Badge> })}</div></td>
                <td data-label="Payment">{order.paymentMethod || 'Not specified'}</td>
                <td data-label="Total">₹{Number(order.total || 0).toLocaleString('en-IN')}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        {!visibleOrders.length && <EmptyState title="No orders found" message={search ? 'Try a different search.' : 'No orders have been returned by the backend.'} />}
      </div>
    </> : null}

    {tab === 'admin-analytics' ? <div className="admin-metric-grid">
      <article className="card admin-metric"><span>Student accounts</span><strong>{students.length}</strong><small>From GET /api/admin/users</small></article>
      <article className="card admin-metric"><span>Vendor accounts</span><strong>{vendorUsers.length}</strong><small>From GET /api/admin/users</small></article>
      <article className="card admin-metric"><span>Vendor profiles</span><strong>{vendors.length}</strong><small>From GET /api/admin/vendors</small></article>
      <article className="card admin-metric"><span>Products</span><strong>{products.length}</strong><small>From GET /api/admin/products</small></article>
      <article className="card admin-metric"><span>Orders</span><strong>{orders.length}</strong><small>From GET /api/admin/orders</small></article>
      <article className="card admin-metric"><span>Pending applications</span><strong>{vendors.filter((v) => v.status === 'Pending').length}</strong><small>Current status snapshot</small></article>
    </div> : null}

    {tab === 'admin-activity' ? <>
      <div className="admin-toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder="Search activity, actor or account" ariaLabel="Search activity log" />
        <span className="toolbar-meta">{visibleActivities.length} of {activities.length} events</span>
      </div>
      <div className="card">
        <div className="admin-table-wrap">
          <table className="table table-stacked">
            <thead><tr><th>When</th><th>Activity</th><th>Actor</th><th>Related account</th></tr></thead>
            <tbody>
              {visibleActivities.map((activity) => <tr key={activity.id}>
                <td data-label="When" title={activity.createdAt ? new Date(activity.createdAt).toLocaleString() : ''}>
                  {activity.createdAt ? formatRelativeTime(activity.createdAt) : 'Time unavailable'}
                </td>
                <td data-label="Activity">
                  <Badge tone={activity.type?.includes('rejected') || activity.type?.includes('deactivated') ? 'danger' : activity.type?.includes('approved') || activity.type?.includes('activated') ? 'success' : 'neutral'}>
                    {(activity.type || 'activity').replace(/_/g, ' ')}
                  </Badge>
                  <div className="cell-main activity-description">{activity.description || activity.title}</div>
                </td>
                <td data-label="Actor">
                  <div className="cell-main">{activity.actorName || 'Not recorded'}</div>
                  {activity.actorEmail ? <div className="cell-sub">{activity.actorEmail}</div> : null}
                </td>
                <td data-label="Related account">
                  {activity.relatedUserName || activity.relatedUserEmail ? <>
                    <div className="cell-main">{activity.relatedUserName || 'Account'}</div>
                    {activity.relatedUserEmail ? <div className="cell-sub">{activity.relatedUserEmail}</div> : null}
                  </> : <span className="cell-sub">—</span>}
                </td>
              </tr>)}
            </tbody>
          </table>
        </div>
        {!visibleActivities.length && <EmptyState title={search ? 'No matching activity' : 'No activity recorded yet'} message={search ? 'Try a different search.' : 'Important platform actions will appear here as they happen.'} />}
      </div>
    </> : null}

    {tab === 'admin-settings' ? <div className="card admin-settings">
      <h2>Signed-in administrator</h2>
      <p>{sessionUser?.fullName || sessionUser?.email || 'Administrator account'}</p>
      <dl>
        <dt>Email</dt><dd>{sessionUser?.email || 'Not provided'}</dd>
        <dt>Role</dt><dd>Administrator</dd>
        <dt>Admin API access</dt><dd>Restricted to authenticated ADMIN users</dd>
        <dt>Account controls</dt><dd>Use Sign out in the navigation or top bar.</dd>
      </dl>
    </div> : null}

    <ConfirmDialog
      open={Boolean(deactivateTarget)}
      title={`Deactivate ${deactivateTarget?.name || 'this account'}?`}
      message={deactivateTarget?.role === 'admin'
        ? 'This administrator will lose access. The server will prevent deactivation if this would leave no active admin accounts.'
        : 'This account will lose access until an administrator activates it again.'}
      confirmLabel="Deactivate account"
      tone="danger"
      busy={Boolean(deactivateTarget && busyId === deactivateTarget.id)}
      onConfirm={() => deactivateTarget && saveUserStatus(deactivateTarget, false)}
      onClose={() => { if (!busyId) setDeactivateTarget(null) }}
    />
  </div>
}
