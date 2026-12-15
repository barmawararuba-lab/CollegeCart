import { useState } from 'react';
import { ShoppingBag, Search, Menu, X, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { MarketplaceNotificationBell } from './MarketplaceNotificationBell';

export const Navbar = ({ currentTab, onNavigate, onSearchClick, onOpenAuth, onOpenNotification }) => {
  const { totalItemsCount, setIsCartOpen } = useCart();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'catalog', label: 'Catalog' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'orders', label: 'Orders' },
  ];
  const handleNavClick = (tabId) => {
    onNavigate(tabId);
    setMobileMenuOpen(false);
  };
  const openAccount = () => {
    if (user?.isLoggedIn) handleNavClick('profile');
    else {
      setMobileMenuOpen(false);
      onOpenAuth?.();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8C3AE] bg-[#FFFCF8]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-16 items-center justify-between gap-3 md:min-h-20">
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} className="rounded-lg p-2 text-[#633D29] transition-colors hover:bg-[#F7EFE5] lg:hidden" aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileMenuOpen} aria-controls="student-mobile-navigation">
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button type="button" onClick={() => handleNavClick('home')} className="flex items-center gap-2.5 text-left" aria-label="CollegeCart home">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#633D29] text-lg font-bold text-white">C</span>
              <span><span className="block text-base font-bold tracking-tight text-[#321B12] sm:text-lg">CollegeCart</span><span className="hidden text-[11px] font-medium text-[#633D29] sm:block">Student Marketplace</span></span>
            </button>
          </div>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Student navigation">
            {navLinks.map((link) => <button key={link.id} type="button" onClick={() => handleNavClick(link.id)} aria-current={currentTab === link.id ? 'page' : undefined} className={currentTab === link.id ? 'min-h-10 rounded-lg bg-[#E8D5C1] px-3 py-2 text-sm font-semibold text-[#321B12]' : 'min-h-10 rounded-lg px-3 py-2 text-sm font-medium text-[#633D29] transition-colors hover:bg-[#F7EFE5] hover:text-[#321B12]'}>{link.label}</button>)}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={onSearchClick} className="hidden min-h-10 items-center gap-2 rounded-lg border border-[#D8C3AE] bg-[#F7EFE5] px-3 text-sm text-[#633D29] transition-colors hover:border-[#A8795D] lg:flex" aria-label="Search the catalog"><Search className="h-4 w-4" /><span>Search catalog</span></button>
            <MarketplaceNotificationBell onOpenTarget={onOpenNotification} />
            <button type="button" onClick={() => setIsCartOpen(true)} className="relative grid h-10 w-10 place-items-center rounded-lg border border-[#D8C3AE] bg-[#F7EFE5] text-[#321B12] transition-colors hover:bg-[#E8D5C1]" aria-label={'Shopping cart, ' + totalItemsCount + (totalItemsCount === 1 ? ' item' : ' items')}>
              <ShoppingBag className="h-4 w-4" />
              {totalItemsCount > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#633D29] px-1 text-[10px] font-bold text-white">{totalItemsCount}</span>}
            </button>
            <button type="button" onClick={openAccount} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#D8C3AE] px-2.5 text-sm font-semibold text-[#633D29] transition-colors hover:bg-[#F7EFE5] sm:px-3" aria-label={user?.isLoggedIn ? 'Account: ' + (user.name || user.email || 'Student') : 'Student account sign in'} aria-current={currentTab === 'profile' ? 'page' : undefined}>
              {user?.name ? <span className="grid h-6 w-6 place-items-center rounded-full bg-[#633D29]/10 text-xs font-bold text-[#633D29]">{user.name.charAt(0)}</span> : <User className="h-4 w-4" />}
              <span className="hidden sm:inline">{user?.isLoggedIn ? 'Account' : 'Sign in'}</span>
            </button>
          </div>
        </div>
      </div>
      {mobileMenuOpen && (
        <div id="student-mobile-navigation" className="space-y-3 border-t border-[#D8C3AE] bg-[#FFFCF8] px-4 py-4 lg:hidden">
          <button type="button" onClick={() => { setMobileMenuOpen(false); onSearchClick?.(); }} className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-[#D8C3AE] bg-[#F7EFE5] px-3 text-left text-sm font-medium text-[#633D29]"><Search className="h-4 w-4" />Search catalog</button>
          <nav className="grid grid-cols-2 gap-2" aria-label="Student navigation">
            {navLinks.map((link) => <button key={link.id} type="button" onClick={() => handleNavClick(link.id)} aria-current={currentTab === link.id ? 'page' : undefined} className={currentTab === link.id ? 'min-h-11 rounded-lg bg-[#633D29] px-3 text-left text-sm font-semibold text-white' : 'min-h-11 rounded-lg bg-[#F7EFE5] px-3 text-left text-sm font-medium text-[#633D29]'}>{link.label}</button>)}
          </nav>
        </div>
      )}
    </header>
  );
};
