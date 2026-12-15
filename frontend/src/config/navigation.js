export const NAV_ITEMS = {
  vendor: [
    {
      path: '/vendor',
      tab: 'vendor-dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      description: 'Store performance at a glance',
    },
    {
      path: '/vendor/products',
      tab: 'vendor-products',
      label: 'Products',
      icon: 'package',
      description: 'Manage catalog, pricing and stock',
    },
    {
      path: '/vendor/orders',
      tab: 'vendor-orders',
      label: 'Orders',
      icon: 'bag',
      description: 'Accept, prepare and complete orders',
    },
  ],
  admin: [
    {
      path: '/admin',
      tab: 'admin-dashboard',
      label: 'Overview',
      icon: 'dashboard',
      description: 'Platform health and activity',
    },
    {
      path: '/admin/vendors',
      tab: 'admin-vendors',
      label: 'Vendor applications',
      icon: 'store',
      description: 'Review campus store applications',
    },
    { path: '/admin/users', tab: 'admin-users', label: 'Users', icon: 'users', description: 'Manage user roles and account status' },
    { path: '/admin/vendors/all', tab: 'admin-vendor-directory', label: 'Vendors', icon: 'store', description: 'View registered vendors' },
    { path: '/admin/products', tab: 'admin-products', label: 'Products', icon: 'package', description: 'Marketplace product data' },
    { path: '/admin/orders', tab: 'admin-orders', label: 'Orders', icon: 'bag', description: 'Marketplace order data' },
    { path: '/admin/analytics', tab: 'admin-analytics', label: 'Analytics & reports', icon: 'trendingUp', description: 'Registration and application summaries' },
    { path: '/admin/activity', tab: 'admin-activity', label: 'Activity log', icon: 'clock', description: 'Platform activity records' },
    { path: '/admin/settings', tab: 'admin-settings', label: 'Settings', icon: 'shield', description: 'Admin workspace settings' },
  ],
}

export const ROLE_META = {
  vendor: {
    label: 'Vendor workspace',
    crumb: 'Vendor',
    switchLabel: 'Vendor workspace',
    switchPath: '/vendor',
  },
  admin: {
    label: 'Admin console',
    crumb: 'Admin',
    switchLabel: 'Admin workspace',
    switchPath: '/admin',
  },
}

export const DEMO_ACCOUNTS = {
  vendor: {
    name: 'Meera Krishnan',
    role: 'Campus Corner Stationery',
    tone: 'indigo',
  },
  admin: {
    name: 'Dr. Ramesh Kulkarni',
    role: 'Platform administrator',
    tone: 'teal',
  },
}
