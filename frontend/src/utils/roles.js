const STUDENT_TABS = new Set(['home', 'catalog', 'marketplace', 'orders', 'profile', 'cart']);

const PATHS = {
  landing: '/',
  roles: '/get-started',
  login: '/login/student',
  register: '/register/student',
  'vendor-login': '/login/vendor',
  'vendor-register': '/register/vendor',
  'admin-login': '/login/admin',
  'reset-password': '/reset-password',
  'forgot-password': '/forgot-password',
  'vendor-pending': '/vendor/pending',
  'vendor-dashboard': '/vendor',
  'vendor-products': '/vendor/products',
  'vendor-orders': '/vendor/orders',
  'admin-dashboard': '/admin',
  'admin-vendors': '/admin/vendors',
  'admin-students': '/admin/students',
  'admin-users': '/admin/users',
  'admin-vendor-directory': '/admin/vendors/all',
  'admin-products': '/admin/products',
  'admin-orders': '/admin/orders',
  'admin-analytics': '/admin/analytics',
  'admin-activity': '/admin/activity',
  'admin-settings': '/admin/settings',
  home: '/home',
  catalog: '/catalog',
  marketplace: '/marketplace',
  orders: '/orders',
  profile: '/profile',
  cart: '/cart',
};

const TABS_BY_PATH = {
  '/': 'landing',
  '/get-started': 'roles',
  '/login': 'roles',
  '/login/student': 'login',
  '/register': 'register',
  '/register/student': 'register',
  '/login/vendor': 'vendor-login',
  '/register/vendor': 'vendor-register',
  '/login/admin': 'admin-login',
  '/reset-password': 'reset-password',
  '/forgot-password': 'forgot-password',
  '/vendor/pending': 'vendor-pending',
  '/vendor': 'vendor-dashboard',
  '/vendor/dashboard': 'vendor-dashboard',
  '/vendor/products': 'vendor-products',
  '/vendor/orders': 'vendor-orders',
  '/admin': 'admin-dashboard',
  '/admin/vendors': 'admin-vendors',
  '/admin/students': 'admin-students',
  '/admin/users': 'admin-users',
  '/admin/vendors/all': 'admin-vendor-directory',
  '/admin/products': 'admin-products',
  '/admin/orders': 'admin-orders',
  '/admin/analytics': 'admin-analytics',
  '/admin/activity': 'admin-activity',
  '/admin/settings': 'admin-settings',
  '/home': 'home',
  '/catalog': 'catalog',
  '/marketplace': 'marketplace',
  '/orders': 'orders',
  '/profile': 'profile',
  '/cart': 'cart',
};

export function vendorAccess(status) {
  const value = String(status || 'pending').toLowerCase();
  if (value === 'approved' || value === 'active') return 'approved';
  if (value === 'rejected' || value === 'denied') return 'rejected';
  return 'pending';
}

export function dashboardTabForUser(user) {
  if (!user?.isLoggedIn) return 'landing';
  if (user.role === 'admin') return 'admin-dashboard';
  if (user.role === 'vendor') {
    return vendorAccess(user.approvalStatus) === 'approved' ? 'vendor-dashboard' : 'vendor-pending';
  }
  return 'home';
}

export function tabFromPath(pathname) {
  const path = (pathname || '/').toLowerCase().replace(/\/$/, '') || '/';
  return TABS_BY_PATH[path] || 'landing';
}

export function pathFor(tab) {
  return PATHS[tab] || '/';
}

export function resolveTab(tab, user) {
  const loggedIn = Boolean(user?.isLoggedIn);
  const requested = PATHS[tab] ? tab : 'landing';

  if (!loggedIn) {
   if (STUDENT_TABS.has(requested)
      || (requested.startsWith('vendor-') && !['vendor-login', 'vendor-register'].includes(requested))
      || (requested.startsWith('admin-') && requested !== 'admin-login')) {
      return 'landing';
    }
    return requested;
  }

  const destination = dashboardTabForUser(user);
  if (requested === 'landing' || requested === 'roles') return destination;
  if (requested === 'login' || requested === 'register' || requested === 'vendor-login' || requested === 'vendor-register' || requested === 'admin-login') {
    return destination;
  }
  if (requested === 'reset-password') return requested;
  if (requested === 'forgot-password') return requested;
  if (STUDENT_TABS.has(requested) && user.role !== 'student') return destination;
  if (requested.startsWith('vendor-') && (user.role !== 'vendor' || destination !== 'vendor-dashboard')) return destination;
  if (requested.startsWith('admin-') && user.role !== 'admin') return destination;
  if (requested === 'vendor-pending' && destination !== 'vendor-pending') return destination;
  return requested;
}

export function isStudentAppTab(tab, user) {
  return Boolean(user?.isLoggedIn && user.role === 'student' && STUDENT_TABS.has(tab));
}
