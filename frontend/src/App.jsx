import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { AppDataProvider } from './context/AppDataProvider';
import { ToastProvider } from './context/ToastProvider';
import { Navbar } from './components/common/Navbar';
import { PublicHeader } from './components/common/PublicHeader';
import { StudentHome } from './pages/home/StudentHome';
import { CatalogPage } from './pages/catalog/CatalogPage';
import PersistentMarketplacePage from './pages/marketplace/PersistentMarketplacePage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { LoginPage } from './pages/auth/LoginPage';
import { PasswordResetPage } from './pages/auth/PasswordResetPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { RoleSelectPage } from './pages/auth/RoleSelectPage';
import { VendorAuthPage } from './pages/auth/VendorAuthPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { VendorPendingPage } from './pages/auth/VendorPendingPage';
import { LandingPage } from './pages/landing/LandingPage';
import { CartPage } from './pages/cart/CartPage';
import { CartDrawer } from './components/cart/CartDrawer';
import { ProductQuickViewModal } from './components/products/ProductQuickViewModal';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { AuthModal } from './components/auth/AuthModal';
import { ContactSellerModal } from './components/marketplace/ContactSellerModal';
import AdminDashboard from './pages/admin/AdminDashboard';
import VendorApproval from './pages/admin/VendorApproval';
import AdminSectionPage from './pages/admin/AdminSectionPage';
import VendorDashboard from './pages/vendor/VendorDashboard';
import ProductManagement from './pages/vendor/ProductManagement';
import OrderManagement from './pages/vendor/OrderManagement';
import DashboardLayout from './components/layout/DashboardLayout';
import { authService } from './services/authService';
import { isStudentAppTab, pathFor, resolveTab, tabFromPath } from './utils/roles';

function getInitialTab() {
  if (typeof window === 'undefined') return 'landing';
  return resolveTab(tabFromPath(window.location.pathname), authService.getCurrentUser());
}

function AppContent() {
  const { user, logout } = useAuth();
  const [requestedTab, setRequestedTab] = useState(getInitialTab);
  const [pendingCatalog, setPendingCatalog] = useState(false);
  const currentTab = resolveTab(pendingCatalog && user?.isLoggedIn ? 'catalog' : requestedTab, user);
  const [catalogFilters, setCatalogFilters] = useState({ category: 'all', search: '' });

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [contactSellerItem, setContactSellerItem] = useState(null);

  useEffect(() => {
    const handleExpiredSession = (event) => {
      const loginTab = event.detail?.loginTab || 'login';
      setPendingCatalog(false);
      setRequestedTab(loginTab);
      window.history.replaceState({}, '', pathFor(loginTab));
    };
    window.addEventListener('collegecart:session-expired', handleExpiredSession);
    return () => window.removeEventListener('collegecart:session-expired', handleExpiredSession);
  }, []);

  useEffect(() => {
    const path = pathFor(currentTab);
    if (window.location.pathname !== path) {
      window.history.replaceState({}, '', path);
    }
  }, [currentTab]);

  useEffect(() => {
    const handlePopState = () => {
      setRequestedTab(tabFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleTabChange = (tabId) => {
    setPendingCatalog(false);
    setRequestedTab(tabId);
    const path = pathFor(resolveTab(tabId, user));
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMarketplaceNotification = (target) => {
    try { sessionStorage.setItem('collegecart_marketplace_notification_target', JSON.stringify(target)); } catch { /* Navigation still works if session storage is unavailable. */ }
    handleTabChange('marketplace');
    window.dispatchEvent(new CustomEvent('collegecart:marketplace-notification', { detail: target }));
  };

  const handleLogout = () => {
    setPendingCatalog(false);
    logout();
    setRequestedTab('landing');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
  };

  const navigateToCatalog = (category = 'all', search = '') => {
    setCatalogFilters({ category: category || 'all', search: search || '' });
    if (!user?.isLoggedIn) {
      handleTabChange('roles');
      setPendingCatalog(true);
      return;
    }
    handleTabChange('catalog');
  };

  const studentApp = isStudentAppTab(currentTab, user);
  const adminWorkspace = ['admin-dashboard', 'admin-vendors', 'admin-students', 'admin-users', 'admin-vendor-directory', 'admin-products', 'admin-orders', 'admin-analytics', 'admin-activity', 'admin-settings'].includes(currentTab);
  const vendorWorkspace = ['vendor-dashboard', 'vendor-products', 'vendor-orders'].includes(currentTab);
  const authScreen = ['roles', 'login', 'register', 'vendor-login', 'vendor-register', 'admin-login', 'reset-password', 'forgot-password'].includes(currentTab);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7EFE5] text-[#321B12]">
      {authScreen ? null : studentApp ? (
        <Navbar
          currentTab={currentTab}
          onNavigate={handleTabChange}
          onSearchClick={() => navigateToCatalog('all', '')}
          onOpenAuth={() => handleTabChange('roles')}
          onLogout={handleLogout}
          onOpenNotification={openMarketplaceNotification}
        />
      ) : adminWorkspace ? null : (
        <PublicHeader
          onNavigate={handleTabChange}
          user={user}
          onLogout={handleLogout}
          showSectionLinks={currentTab === 'landing'}
        />
      )}

      <main className="flex-1">
        {currentTab === 'landing' && (
          <LandingPage onNavigate={handleTabChange} onSearch={navigateToCatalog} isLoggedIn={Boolean(user?.isLoggedIn)} />
        )}

        {currentTab === 'roles' && (
          <RoleSelectPage onNavigate={handleTabChange} />
        )}

        {currentTab === 'vendor-login' && (
          <VendorAuthPage mode="login" onNavigate={handleTabChange} />
        )}

        {currentTab === 'vendor-register' && (
          <VendorAuthPage mode="register" onNavigate={handleTabChange} />
        )}

        {currentTab === 'admin-login' && (
          <AdminLoginPage onNavigate={handleTabChange} />
        )}

        {currentTab === 'vendor-pending' && (
          <VendorPendingPage user={user} />
        )}

        {vendorWorkspace && <DashboardLayout role="vendor" path={window.location.pathname.replace(/\/$/, '') || '/vendor'} onNavigate={handleTabChange} onLogout={handleLogout}>
          {currentTab === 'vendor-dashboard' ? <VendorDashboard navigate={handleTabChange} /> : currentTab === 'vendor-products' ? <ProductManagement /> : <OrderManagement />}
        </DashboardLayout>}

        {adminWorkspace && (
          <DashboardLayout role="admin" path={window.location.pathname.replace(/\/$/, '') || '/admin'} onNavigate={handleTabChange} onLogout={handleLogout}>
            {currentTab === 'admin-dashboard' ? (
              <AdminDashboard navigate={(path) => handleTabChange(tabFromPath(path))} />
            ) : currentTab === 'admin-vendors' ? (
              <VendorApproval />
            ) : (<AdminSectionPage tab={currentTab} />
            )}
          </DashboardLayout>
        )}

        {currentTab === 'home' && (
          <StudentHome
            onQuickView={(product) => setQuickViewProduct(product)}
            onNavigateCatalog={navigateToCatalog}
            onNavigateMarketplace={() => handleTabChange('marketplace')}
            onNavigateOrders={() => handleTabChange('orders')}
            onContactSeller={(item) => setContactSellerItem(item)}
          />
        )}

        {currentTab === 'login' && <LoginPage onNavigate={handleTabChange} />}
        {currentTab === 'reset-password' && <PasswordResetPage onNavigate={handleTabChange} />}
        {currentTab === 'forgot-password' && <ForgotPasswordPage onNavigate={handleTabChange} />}

        {currentTab === 'register' && <RegisterPage onNavigate={handleTabChange} />}

        {currentTab === 'cart' && (
          <CartPage
            onProceedToCheckout={() => setIsCheckoutOpen(true)}
            onBrowseCatalog={() => handleTabChange('catalog')}
          />
        )}

        {currentTab === 'catalog' && (
          <CatalogPage
            initialCategory={catalogFilters.category}
            initialSearch={catalogFilters.search}
            onQuickView={(product) => setQuickViewProduct(product)}
          />
        )}

        {currentTab === 'marketplace' && <PersistentMarketplacePage />}

        {currentTab === 'orders' && (
          <OrdersPage onBrowseCatalog={() => handleTabChange('catalog')} />
        )}

        {currentTab === 'profile' && (
          <ProfilePage
            onOpenAuth={() => handleTabChange('login')}
            onNavigateOrders={() => handleTabChange('orders')}
          />
        )}
      </main>

      {studentApp && <CartDrawer
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
        onBrowseCatalog={() => handleTabChange('catalog')}
        onViewFullCart={() => handleTabChange('cart')}
      />}

      {studentApp && <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />}

      {studentApp && <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderPlaced={() => handleTabChange('orders')}
      />}

      {studentApp && <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />}

      {studentApp && <ContactSellerModal
        item={contactSellerItem}
        isOpen={Boolean(contactSellerItem)}
        onClose={() => setContactSellerItem(null)}
      />}

    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <CartProvider>
          <AppDataProvider>
            <AppContent />
          </AppDataProvider>
        </CartProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
