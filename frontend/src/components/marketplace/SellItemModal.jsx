import { useState, useEffect } from 'react';
import { X, PlusCircle, CheckCircle, Upload, Image as ImageIcon, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../data/categories';

const SellItemModalForm = ({ onClose, onSaveListing, editingItem, user }) => {
  const [title, setTitle] = useState(() => (editingItem ? editingItem.title || '' : ''));
  const [category, setCategory] = useState(() => (editingItem ? editingItem.category || 'textbooks' : 'textbooks'));
  const [price, setPrice] = useState(() => (editingItem ? String(editingItem.price || '') : ''));
  const [originalValue, setOriginalValue] = useState(() => (editingItem ? String(editingItem.originalValue || '') : ''));
  const [condition, setCondition] = useState(() => (editingItem ? editingItem.condition || 'Good' : 'Good'));
  const [location, setLocation] = useState(() => (editingItem ? editingItem.location || 'Central Library Lobby' : (user?.dormBlock ? `${user.dormBlock} Gate` : 'Central Library Lobby')));
  const [description, setDescription] = useState(() => (editingItem ? editingItem.description || '' : ''));
  const [image, setImage] = useState(() => (editingItem ? editingItem.image || '' : 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'));
  const [imagePreview, setImagePreview] = useState(() => (editingItem ? editingItem.image || '' : 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'));

  const [error, setError] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Handle local file selection with FileReader for immediate preview
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image file size must be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const dataUrl = uploadEvent.target?.result;
      if (typeof dataUrl === 'string') {
        setImage(dataUrl);
        setImagePreview(dataUrl);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePresetImage = (url) => {
    setImage(url);
    setImagePreview(url);
    setError(null);
  };

  const validate = () => {
    if (!title.trim() || title.trim().length < 3) {
      setError('Item title must be at least 3 characters long.');
      return false;
    }
    const numPrice = Number(price);
    if (!price || isNaN(numPrice) || numPrice <= 0) {
      setError('Please enter a valid asking price greater than ₹0.');
      return false;
    }
    const numOrig = Number(originalValue);
    if (originalValue && (isNaN(numOrig) || numOrig < numPrice)) {
      setError('Original price must be equal to or higher than the asking price.');
      return false;
    }
    if (!location.trim()) {
      setError('Please specify a campus pickup location or dorm gate.');
      return false;
    }
    if (!description.trim() || description.trim().length < 5) {
      setError('Please provide a brief description (at least 5 characters).');
      return false;
    }
    if (!imagePreview) {
      setError('Please provide an image or select a preset photo for your listing.');
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!validate()) return;

    const conditionColors = {
      'Like New': 'bg-emerald-100 text-emerald-800 border-emerald-300',
      'Good': 'bg-[#E8D5C1] text-[#321B12] border-[#D8C3AE]',
      'Fair': 'bg-amber-100 text-amber-800 border-amber-300'
    };

    const listingData = {
      id: editingItem ? editingItem.id : `used-${Date.now()}`,
      title: title.trim(),
      category,
      price: Number(price),
      originalValue: originalValue ? Number(originalValue) : Math.round(Number(price) * 1.5),
      condition,
      conditionBadgeColor: conditionColors[condition] || conditionColors['Good'],
      postedDate: editingItem ? editingItem.postedDate : 'Just now',
      seller: editingItem ? editingItem.seller : {
        id: user?.id || 'STU-DEMO',
        name: user?.name || 'Student Seller',
        major: user?.major || 'Campus Student',
        dorm: user?.dormBlock || 'Hostel 4',
        rating: 5.0,
        verifiedStudent: true,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      },
      location: location.trim(),
      image: image || imagePreview,
      description: description.trim(),
      tags: [category, condition, 'Student Sale']
    };

    if (onSaveListing) onSaveListing(listingData, Boolean(editingItem));
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  if (isSuccess) {
    return (
      <div className="text-center py-8 space-y-3">
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
          <CheckCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-[#321B12]">
          {editingItem ? 'Listing Updated Successfully!' : 'Listing Published!'}
        </h3>
        <p className="text-xs text-[#633D29]">
          {editingItem ? 'Your listing changes are now visible.' : 'Your item is now live in the Second-Hand Student Marketplace.'}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#633D29] bg-[#633D29]/10 px-2 py-0.5 rounded">
          Peer Marketplace
        </span>
        <h2 className="text-lg font-bold text-[#321B12] mt-1">
          {editingItem ? 'Edit Your Listing' : 'Post Item for Campus Sale'}
        </h2>
        <p className="text-xs text-[#633D29]">
          Posting as <strong className="text-[#321B12]">{user?.name || 'Verified Student'}</strong> • {user?.dormBlock || 'Campus Hostels'}
        </p>
      </div>

      {error && (
        <div className="p-3 bg-[#633D29]/10 border border-[#633D29]/20 text-[#633D29] text-xs rounded-lg flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-[#321B12] mb-1">
          Item Title *
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Casio Scientific Calculator FX-991EX"
          className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29]"
        />
      </div>

      {/* Category & Condition */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#321B12] mb-1">
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs font-medium text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29]"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#321B12] mb-1">
            Condition *
          </label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs font-medium text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29]"
          >
            <option value="Like New">Like New (Unused / pristine)</option>
            <option value="Good">Good (Minor usage marks)</option>
            <option value="Fair">Fair (Noticeable wear, fully functional)</option>
          </select>
        </div>
      </div>

      {/* Price & Original Value */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#321B12] mb-1">
            Asking Price (₹) *
          </label>
          <input
            type="number"
            required
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="500"
            className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#321B12] mb-1">
            Original Retail Price (₹)
          </label>
          <input
            type="number"
            min="1"
            value={originalValue}
            onChange={(e) => setOriginalValue(e.target.value)}
            placeholder="1200"
            className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29]"
          />
        </div>
      </div>

      {/* Pickup Location */}
      <div>
        <label className="block text-xs font-semibold text-[#321B12] mb-1">
          Preferred Campus Pickup Spot *
        </label>
        <input
          type="text"
          required
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Central Library Lobby, Hostel 4 Gate"
          className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29]"
        />
      </div>

      {/* Client-Side Image Upload & Preview */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-[#321B12]">
          Item Photo & Live Preview *
        </label>

        <div className="flex gap-3 items-center">
          {/* Preview Thumbnail */}
          <div className="w-20 h-20 rounded-xl bg-[#F7EFE5] border border-[#D8C3AE] overflow-hidden shrink-0 flex items-center justify-center">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="w-6 h-6 text-[#633D29]" />
            )}
          </div>

          {/* Upload or Preset Controls */}
          <div className="flex-1 space-y-1.5 text-xs">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#633D29]/10 text-[#633D29] hover:bg-[#633D29]/20 font-semibold cursor-pointer transition-colors border border-[#633D29]/25">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Image from Device</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <p className="text-[10px] text-[#633D29]">
              Max 5MB (JPG, PNG, WebP) with instant client-side preview.
            </p>
          </div>
        </div>

        {/* Sample Presets */}
        <div className="flex items-center gap-2 pt-1 text-[11px] text-[#633D29]">
          <span>Presets:</span>
          <button
            type="button"
            onClick={() => handlePresetImage('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80')}
            className="text-[#633D29] hover:underline cursor-pointer"
          >
            Book
          </button>
          •
          <button
            type="button"
            onClick={() => handlePresetImage('https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=800&q=80')}
            className="text-[#633D29] hover:underline cursor-pointer"
          >
            Calculator
          </button>
          •
          <button
            type="button"
            onClick={() => handlePresetImage('https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=800&q=80')}
            className="text-[#633D29] hover:underline cursor-pointer"
          >
            Hostel Fridge
          </button>
          •
          <button
            type="button"
            onClick={() => handlePresetImage('https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80')}
            className="text-[#633D29] hover:underline cursor-pointer"
          >
            Bicycle
          </button>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-[#321B12] mb-1">
          Description & Condition Notes *
        </label>
        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mention semester usage, condition of pages, any accessories included..."
          className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg p-2.5 focus:outline-hidden focus:border-[#633D29] resize-none"
        />
      </div>

      {/* Safety Reminder */}
      <div className="p-2.5 bg-[#E8D5C1]/45 rounded-lg border border-[#D8C3AE] text-[11px] text-[#321B12] flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Campus Safety: Meet buyers only in designated public spots (e.g. Central Library, Student Union). Never exchange passwords or sensitive tokens.</span>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-2 px-3 border border-[#D8C3AE] rounded-lg text-xs font-semibold text-[#633D29] hover:bg-slate-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 py-2 px-3 bg-[#633D29] hover:bg-[#321B12] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          {editingItem ? 'Save Changes' : 'Publish Listing'}
        </button>
      </div>
    </form>
  );
};

export const SellItemModal = ({ isOpen, onClose, onSaveListing, editingItem = null }) => {
  const { user } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60  animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl border border-[#D8C3AE] shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-[#633D29] hover:text-[#321B12] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <SellItemModalForm
          key={editingItem ? editingItem.id : 'new-listing'}
          onClose={onClose}
          onSaveListing={onSaveListing}
          editingItem={editingItem}
          user={user}
        />
      </div>
    </div>
  );
};
