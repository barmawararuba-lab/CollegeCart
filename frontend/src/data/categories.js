export const CATEGORIES = [
  {
    id: 'textbooks',
    name: 'Textbooks & Study',
    description: 'Engineering, B.Com, Sciences & Semester reference books',
    icon: 'BookOpen',
    itemCount: '240+ items',
    badge: 'Semester Essential',
    color: 'indigo',
    bgGradient: 'from-indigo-600 to-blue-700'
  },
  {
    id: 'electronics',
    name: 'Electronics & Tech',
    description: 'Laptops, chargers, noise-canceling earphones & study gadgets',
    icon: 'Laptop',
    itemCount: '180+ items',
    badge: 'Popular',
    color: 'blue',
    bgGradient: 'from-blue-600 to-cyan-700'
  },
  {
    id: 'dorm',
    name: 'Dorm & Hostel Essentials',
    description: 'Bedding, study lamps, organizers, mini appliances & storage',
    icon: 'Home',
    itemCount: '310+ items',
    badge: 'Top Pick',
    color: 'violet',
    bgGradient: 'from-violet-600 to-indigo-700'
  },
  {
    id: 'stationery',
    name: 'Stationery & Lab Gear',
    description: 'Notebooks, pens, scientific calculators & drafting kits',
    icon: 'PenTool',
    itemCount: '150+ items',
    badge: null,
    color: 'sky',
    bgGradient: 'from-sky-600 to-indigo-600'
  },
  {
    id: 'merch',
    name: 'Campus Merch',
    description: 'Official university hoodies, t-shirts, caps & backpacks',
    icon: 'Shirt',
    itemCount: '95+ items',
    badge: 'Official',
    color: 'slate',
    bgGradient: 'from-slate-800 to-slate-950'
  },
  {
    id: 'snacks',
    name: 'Hostel Munchies & Beverages',
    description: 'Late-night instant noodles, coffee, energy drinks & snacks',
    icon: 'Coffee',
    itemCount: '120+ items',
    badge: '20-Min Delivery',
    color: 'amber',
    bgGradient: 'from-amber-500 to-amber-700'
  }
];

export const getCategoryById = (id) => CATEGORIES.find((cat) => cat.id === id);
