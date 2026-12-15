export const PRODUCTS = [
  {
    id: 'prod-101',
    name: 'Advanced Engineering Mathematics (10th Ed)',
    category: 'textbooks',
    price: 499,
    originalPrice: 1299,
    discountPercentage: 62,
    rating: 4.8,
    reviewsCount: 142,
    inStock: true,
    stockCount: 18,
    isFeatured: true,
    isTrending: true,
    badge: 'Best Seller',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'Campus Bookstore Hub',
      rating: 4.9,
      campusLocation: 'Student Union Building, Floor 1'
    },
    description: 'Comprehensive reference for engineering and computer science students covering linear algebra, differential equations, and complex analysis.',
    specifications: {
      Format: 'Hardcover',
      Edition: '10th Edition',
      Author: 'Erwin Kreyszig',
      Language: 'English'
    }
  },
  {
    id: 'prod-102',
    name: 'Wireless Active Noise-Canceling Earbuds',
    category: 'electronics',
    price: 1499,
    originalPrice: 2999,
    discountPercentage: 50,
    rating: 4.9,
    reviewsCount: 310,
    inStock: true,
    stockCount: 25,
    isFeatured: true,
    isTrending: true,
    badge: 'Must Have',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'TechBytes Store',
      rating: 4.8,
      campusLocation: 'Engineering Block Plaza'
    },
    description: 'Focus during late-night library sessions with immersive active noise cancelation, 30-hour battery life, and ultra-comfortable fit.',
    specifications: {
      BatteryLife: '30 hours total',
      Connectivity: 'Bluetooth 5.3',
      Mic: 'Built-in HD Microphone',
      Weight: '45g'
    }
  },
  {
    id: 'prod-103',
    name: 'Adjustable LED Study Desk Lamp with Wireless Charging',
    category: 'dorm',
    price: 799,
    originalPrice: 1499,
    discountPercentage: 47,
    rating: 4.7,
    reviewsCount: 88,
    inStock: true,
    stockCount: 12,
    isFeatured: true,
    isTrending: false,
    badge: 'Hostel Essential',
    image: 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'DormDeco Campus Outlet',
      rating: 4.7,
      campusLocation: 'North Hostel Commons'
    },
    description: 'Sleek desk lamp featuring 5 color modes, touch brightness controls, built-in Qi wireless charging pad, and USB-C port.',
    specifications: {
      Power: '12W LED',
      ChargingPad: '10W Fast Wireless',
      Modes: 'Warm, Neutral, Cool White',
      Timer: '45-min Auto Shutoff'
    }
  },
  {
    id: 'prod-104',
    name: 'Casio FX-991ES Plus 2nd Edition Scientific Calculator',
    category: 'stationery',
    price: 999,
    originalPrice: 1395,
    discountPercentage: 28,
    rating: 4.9,
    reviewsCount: 412,
    inStock: true,
    stockCount: 40,
    isFeatured: false,
    isTrending: true,
    badge: 'Exam Approved',
    image: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'Campus Stationery Direct',
      rating: 4.9,
      campusLocation: 'Science Complex Kiosk'
    },
    description: 'Natural textbook display, multi-line equation solver, matrix calculations, and spreadsheet functions permitted in university exams.',
    specifications: {
      Display: 'Natural Textbook Display',
      Functions: '417 Functions',
      Power: 'Dual Power (Solar + Battery)',
      Warranty: '3 Years'
    }
  },
  {
    id: 'prod-105',
    name: 'Official University Heavyweight Fleece Pullover Hoodie',
    category: 'merch',
    price: 899,
    originalPrice: 1599,
    discountPercentage: 44,
    rating: 4.8,
    reviewsCount: 195,
    inStock: true,
    stockCount: 30,
    isFeatured: true,
    isTrending: true,
    badge: 'Official Gear',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'University Athletics Shop',
      rating: 4.9,
      campusLocation: 'Stadium Store'
    },
    description: 'Premium cotton-blend heavyweight hoodie embroidered with the official university crest. Ultra-soft fleece interior and spacious kangaroo pocket.',
    specifications: {
      Material: '80% Cotton, 20% Polyester',
      Fit: 'Unisex Standard Fit',
      Care: 'Machine Wash Cold',
      Sizes: 'S, M, L, XL, XXL'
    }
  },
  {
    id: 'prod-106',
    name: 'Midnight Study Snack & Energy Survival Pack (12-Piece)',
    category: 'snacks',
    price: 349,
    originalPrice: 499,
    discountPercentage: 30,
    rating: 4.6,
    reviewsCount: 76,
    inStock: true,
    stockCount: 50,
    isFeatured: false,
    isTrending: true,
    badge: '20-Min Delivery',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'Hostel Express Munchies',
      rating: 4.6,
      campusLocation: 'West Hostel Hub'
    },
    description: 'Curated mix of instant noodles, protein bars, cold brew coffee cans, and crunchy snacks for exam preparation nights.',
    specifications: {
      Quantity: '12 assorted items',
      Dietary: 'Vegetarian Options Included',
      Delivery: 'Under 20 Mins to Hostel Room'
    }
  },
  {
    id: 'prod-107',
    name: 'Ergonomic Mesh Study Chair with Lumbar Support',
    category: 'dorm',
    price: 2499,
    originalPrice: 3999,
    discountPercentage: 38,
    rating: 4.7,
    reviewsCount: 64,
    inStock: true,
    stockCount: 8,
    isFeatured: false,
    isTrending: false,
    badge: 'Comfort Plus',
    image: 'https://images.unsplash.com/photo-1580481072645-022f9a6d8310?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1580481072645-022f9a6d8310?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'DormDeco Campus Outlet',
      rating: 4.7,
      campusLocation: 'North Hostel Commons'
    },
    description: 'Breathable back mesh, adjustable lumbar support, and flip-up armrests designed for long study hours in hostel rooms.',
    specifications: {
      Capacity: 'Up to 120 kg',
      Adjustability: 'Height, Lumbar & Tilt',
      Material: 'Breathable Nylon Mesh'
    }
  },
  {
    id: 'prod-108',
    name: 'Insulated Stainless Steel University Water Bottle (1L)',
    category: 'merch',
    price: 499,
    originalPrice: 799,
    discountPercentage: 38,
    rating: 4.9,
    reviewsCount: 220,
    inStock: true,
    stockCount: 35,
    isFeatured: false,
    isTrending: true,
    badge: 'Eco Friendly',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80'
    ],
    vendor: {
      name: 'University Athletics Shop',
      rating: 4.9,
      campusLocation: 'Stadium Store'
    },
    description: 'Double-wall vacuum insulated flask keeps water ice-cold for 24 hours or hot for 12 hours. Sweat-free powder coat finish.',
    specifications: {
      Capacity: '1000 ml',
      Insulation: 'Double Wall Vacuum',
      BPAFree: '100% Food Grade Steel'
    }
  }
];

export const getFeaturedProducts = () => PRODUCTS.filter((p) => p.isFeatured);
export const getTrendingProducts = () => PRODUCTS.filter((p) => p.isTrending);
export const getProductsByCategory = (cat) => PRODUCTS.filter((p) => p.category === cat);
export const getProductById = (id) => PRODUCTS.find((p) => p.id === id);
