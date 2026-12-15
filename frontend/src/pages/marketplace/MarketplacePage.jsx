import { useState, useMemo, useCallback } from 'react';
import {
  Search, Plus, MapPin, ShieldCheck, Tag, Edit3, Trash2,
  AlertCircle, AlertTriangle, UserCheck, LogIn, CheckCircle2
} from 'lucide-react';
import { USED_ITEMS } from '../../data/usedItems';
import { Badge } from '../../components/common/Badge';
import { ContactSellerModal } from '../../components/marketplace/ContactSellerModal';
import { SellItemModal } from '../../components/marketplace/SellItemModal';
import { useAuth } from '../../context/AuthContext';

export const MarketplacePage = ({ onNavigate }) => {
  const { user } = useAuth();

  const [items, setItems] = useState(USED_ITEMS);
  const [activeViewTab, setActiveViewTab] = useState('all'); // 'all' | 'my-listings'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modals & Actions
  const [activeContactItem, setActiveContactItem] = useState(null);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [feedbackNotice, setFeedbackNotice] = useState(null);

  // Helper to check if a listing belongs to the logged-in student
  const isOwner = useCallback((item) => {
    if (!user || !user.isLoggedIn) return false;
    return (
      item.seller?.id === user.id ||
      item.seller?.name === user.name ||
      item.seller?.email === user.email ||
      (user.name === 'Rahul Sharma' && item.seller?.name === 'A. Sharma')
    );
  }, [user]);

  const handlePostItemClick = () => {
    if (!user || !user.isLoggedIn) {
      setFeedbackNotice({
        type: 'warning',
        text: 'Please sign in to your student account before listing an item for sale.'
      });
      return;
    }
    setEditingItem(null);
    setIsSellModalOpen(true);
  };

  const handleEditItem = (item) => {
    if (!isOwner(item)) return;
    setEditingItem(item);
    setIsSellModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deletingItem || !isOwner(deletingItem)) return;
    setItems((prev) => prev.filter((i) => i.id !== deletingItem.id));
    setFeedbackNotice({
      type: 'success',
      text: `Listing "${deletingItem.title}" deleted successfully.`
    });
    setDeletingItem(null);
    setTimeout(() => setFeedbackNotice(null), 3000);
  };

  const handleSaveListing = (savedListing, isEdit) => {
    if (isEdit) {
      setItems((prev) => prev.map((item) => (item.id === savedListing.id ? savedListing : item)));
      setFeedbackNotice({
        type: 'success',
        text: `Listing "${savedListing.title}" updated successfully.`
      });
    } else {
      setItems((prev) => [savedListing, ...prev]);
      setFeedbackNotice({
        type: 'success',
        text: `New listing "${savedListing.title}" published to marketplace!`
      });
    }
    setEditingItem(null);
    setTimeout(() => setFeedbackNotice(null), 3000);
  };

  // Filter & tab calculations
  const myItemsCount = useMemo(() => {
    if (!user || !user.isLoggedIn) return 0;
    return items.filter(isOwner).length;
  }, [items, isOwner, user]);

  const filteredItems = useMemo(() => {
    let result = [...items];

    if (activeViewTab === 'my-listings') {
      result = result.filter(isOwner);
    }

    if (selectedCategory && selectedCategory !== 'all') {
      result = result.filter((item) => item.category === selectedCategory);
    }

    if (selectedCondition && selectedCondition !== 'all') {
      result = result.filter((item) => item.condition === selectedCondition);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          (item.seller && item.seller.name.toLowerCase().includes(q))
      );
    }

    return result;
  }, [items, activeViewTab, selectedCategory, selectedCondition, searchQuery, isOwner]);

  return (
    <div className="bg-[#F7EFE5] py-8 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full min-h-[calc(100vh-16rem)]">

      {/* Top Banner / Header */}
      <div className="bg-[#633D29] text-white rounded-xl p-6 sm:p-8 mb-6 border border-[#321B12]/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <Badge variant="cyan" className="bg-[#E8D5C1]/20 text-white border-white/20">
              Campus Peer Exchange
            </Badge>
            <span className="text-xs text-white/80">• Verified College IDs</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Second-Hand Student Marketplace
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            Pass on textbooks, electronics, and dorm appliances to fellow students. Zero commission, direct campus pickup.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePostItemClick}
          className="bg-white hover:bg-[#F7EFE5] text-[#321B12] font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          Post Item for Sale
        </button>
      </div>

      {/* Safety Guidance Strip */}
      <div className="bg-white p-3.5 rounded-xl border border-[#D8C3AE] shadow-xs mb-6 text-xs text-[#321B12] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#633D29]/10 text-[#633D29] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-[#321B12]">Campus Safety Guidelines:</span>{' '}
            <span className="text-[#633D29]">
              Always meet in public campus zones (Library, Student Union). Inspect item condition before paying. No advance OTP transfers.
            </span>
          </div>
        </div>
      </div>

      {/* Global Feedback Banner */}
      {feedbackNotice && (
        <div className={`p-3 rounded-xl mb-6 text-xs flex items-center justify-between border ${
          feedbackNotice.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-[#633D29]/10 text-[#633D29] border-[#633D29]/20'
        }`}>
          <div className="flex items-center gap-2">
            {feedbackNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <span>{feedbackNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackNotice(null)}
            className="hover:underline font-bold text-[11px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Segmented Control & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#D8C3AE] shadow-xs mb-8 space-y-4">

        {/* Row 1: All Listings vs My Listings Segmented Tabs + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

          {/* Segmented View Tabs */}
          <div className="flex items-center bg-[#F7EFE5] p-1 rounded-xl border border-[#D8C3AE]">
            <button
              type="button"
              onClick={() => setActiveViewTab('all')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeViewTab === 'all'
                  ? 'bg-white text-[#321B12] shadow-xs font-bold'
                  : 'text-[#633D29] hover:text-[#321B12]'
              }`}
            >
              All Campus Listings ({items.length})
            </button>
            <button
              type="button"
              onClick={() => {
                if (!user || !user.isLoggedIn) {
                  setFeedbackNotice({
                    type: 'warning',
                    text: 'Please sign in to view and manage your own active listings.'
                  });
                }
                setActiveViewTab('my-listings');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeViewTab === 'my-listings'
                  ? 'bg-[#633D29] text-white shadow-xs font-bold'
                  : 'text-[#633D29] hover:text-[#321B12]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>My Listings ({myItemsCount})</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, dorm or seller..."
              className="w-full bg-[#F7EFE5] border border-[#D8C3AE] rounded-lg pl-9 pr-3 py-2 text-xs text-[#321B12] placeholder-[#633D29] focus:border-[#633D29] focus:outline-hidden"
            />
          </div>

        </div>

        {/* Row 2: Condition & Category Filters */}
        <div className="pt-3 border-t border-[#D8C3AE] flex flex-wrap items-center justify-between gap-3 text-xs">

          {/* Condition Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="font-semibold text-[#633D29] mr-1">Condition:</span>
            {['all', 'Like New', 'Good', 'Fair'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCondition(c)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                  selectedCondition === c
                    ? 'bg-[#633D29] text-white font-bold'
                    : 'bg-[#F7EFE5] text-[#633D29] hover:text-[#321B12] border border-[#D8C3AE]'
                }`}
              >
                {c === 'all' ? 'All Conditions' : c}
              </button>
            ))}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="font-semibold text-[#633D29] mr-1">Category:</span>
            {[
              { id: 'all', label: 'All Items' },
              { id: 'textbooks', label: 'Books' },
              { id: 'electronics', label: 'Tech & Gadgets' },
              { id: 'dorm', label: 'Dorm & Furniture' }
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#633D29]/10 text-[#633D29] font-bold'
                    : 'text-[#633D29] hover:text-[#321B12]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Listing Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isUserOwner = isOwner(item);

            return (
              <div
                key={item.id}
                className={`bg-white rounded-xl border shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between ${
                  isUserOwner ? 'border-[#633D29]/50 ring-1 ring-[#633D29]/20' : 'border-[#D8C3AE]'
                }`}
              >
                <div>
                  {/* Photo & Top Badges */}
                  <div className="relative aspect-video bg-[#F7EFE5] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/95  text-[#321B12] border border-[#D8C3AE] shadow-xs">
                        {item.condition}
                      </span>
                      {isUserOwner && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#633D29] text-white shadow-xs">
                          Your Listing
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-2.5 right-2.5 bg-[#321B12]/90  text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                      ₹{item.price.toLocaleString('en-IN')}{' '}
                      <span className="line-through text-slate-300 text-[10px] ml-1">
                        ₹{item.originalValue.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] text-[#633D29] mb-1.5">
                      <span className="flex items-center gap-1 font-medium">
                        <MapPin className="w-3 h-3 text-[#633D29]" />
                        {item.location}
                      </span>
                      <span>{item.postedDate}</span>
                    </div>

                    <h3 className="font-semibold text-[#321B12] text-sm line-clamp-1 mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#633D29] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Card Footer: Owner Actions vs Contact Seller */}
                <div className="p-4 pt-0 border-t border-[#D8C3AE] mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden shrink-0 border border-[#D8C3AE]">
                      <img src={item.seller?.avatar} alt={item.seller?.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#321B12] leading-tight flex items-center gap-1">
                        {item.seller?.name}
                        {item.seller?.verifiedStudent && (
                          <ShieldCheck className="w-3 h-3 text-[#633D29]" title="Verified Student" />
                        )}
                      </div>
                      <div className="text-[10px] text-[#633D29]">{item.seller?.dorm}</div>
                    </div>
                  </div>

                  {isUserOwner ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditItem(item)}
                        className="p-1.5 rounded-lg border border-[#D8C3AE] hover:bg-[#633D29]/10 text-[#633D29] transition-colors cursor-pointer"
                        title="Edit listing"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        className="p-1.5 rounded-lg border border-[#D8C3AE] hover:bg-[#633D29]/10 text-[#633D29] transition-colors cursor-pointer"
                        title="Delete listing"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveContactItem(item)}
                      className="bg-[#633D29] hover:bg-[#321B12] text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer shadow-xs"
                    >
                      Contact Seller
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : activeViewTab === 'my-listings' ? (
        /* Empty State for My Listings */
        <div className="bg-white rounded-xl border border-[#D8C3AE] p-12 text-center space-y-3 max-w-lg mx-auto shadow-xs">
          <div className="w-12 h-12 rounded-full bg-[#633D29]/10 text-[#633D29] mx-auto flex items-center justify-center">
            <Tag className="w-6 h-6" />
          </div>
          <h2 className="font-bold text-[#321B12] text-base">
            {!user || !user.isLoggedIn ? 'Sign in to access your listings' : 'You have no active listings'}
          </h2>
          <p className="text-xs text-[#633D29] max-w-sm mx-auto">
            {!user || !user.isLoggedIn
              ? 'Log in with your college credentials to view, edit, or delete items you have posted for campus sale.'
              : 'Pass on your pre-owned textbooks, electronics, or dorm gear to fellow students with zero commission.'}
          </p>
          <div className="pt-2">
            {!user || !user.isLoggedIn ? (
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('login')}
                className="bg-[#633D29] hover:bg-[#321B12] text-white px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer shadow-xs inline-flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In to CollegeCart</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePostItemClick}
                className="bg-[#633D29] hover:bg-[#321B12] text-white px-5 py-2 rounded-lg text-xs font-semibold cursor-pointer shadow-xs inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post Your First Item</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Empty State for All Listings */
        <div className="bg-white rounded-xl border border-[#D8C3AE] p-12 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-[#633D29] mx-auto flex items-center justify-center">
            <Tag className="w-6 h-6" />
          </div>
          <h2 className="font-bold text-[#321B12] text-base">No listings match your search</h2>
          <p className="text-xs text-[#633D29] max-w-sm mx-auto">
            Try adjusting your search keywords, condition, or category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCondition('all');
              setSelectedCategory('all');
            }}
            className="bg-[#633D29] hover:bg-[#321B12] text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60  animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-[#D8C3AE] shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#633D29]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-base text-[#321B12]">Delete Listing?</h3>
            </div>
            <p className="text-xs text-[#633D29] leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-[#321B12]">&quot;{deletingItem.title}&quot;</strong>? This item will be removed from the campus marketplace immediately.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="flex-1 py-2 px-3 border border-[#D8C3AE] rounded-lg text-xs font-semibold text-[#633D29] hover:bg-slate-50 cursor-pointer"
              >
                Keep Listing
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="flex-1 py-2 px-3 bg-[#633D29] hover:bg-[#321B12] text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <ContactSellerModal
        key={user?.id || user?.email || 'guest'}
        item={activeContactItem}
        isOpen={Boolean(activeContactItem)}
        onClose={() => setActiveContactItem(null)}
      />

      <SellItemModal
        isOpen={isSellModalOpen}
        onClose={() => {
          setIsSellModalOpen(false);
          setEditingItem(null);
        }}
        onSaveListing={handleSaveListing}
        editingItem={editingItem}
      />

    </div>
  );
};
