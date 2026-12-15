export const USED_ITEMS = [
  {
    id: 'used-201',
    title: 'Mini Hostel Refrigerator 90L (Single Door)',
    category: 'dorm',
    price: 3499,
    originalValue: 8500,
    condition: 'Like New', // 'Like New' | 'Good' | 'Fair'
    conditionBadgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    postedDate: '2 hours ago',
    seller: {
      name: 'A. Sharma',
      major: 'Computer Science, Final Year',
      dorm: 'Hostel 4, Room 204',
      rating: 5.0,
      verifiedStudent: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    location: 'Hostel 4 Gate Pickup',
    image: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=800&q=80',
    description: 'Clean compact mini fridge used for 1 semester only. Quiet compressor, includes ice cube tray and small freezer compartment. Perfect for hostel rooms.',
    tags: ['Mini Fridge', 'Hostel Furniture', 'Graduating Sale']
  },
  {
    id: 'used-202',
    title: 'Engineering Mechanics & Calculus Bundle (2 Books)',
    category: 'textbooks',
    price: 450,
    originalValue: 1400,
    condition: 'Good',
    conditionBadgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
    postedDate: '5 hours ago',
    seller: {
      name: 'R. Patel',
      major: 'Mechanical Engg, 3rd Year',
      dorm: 'Hostel 2, Room 112',
      rating: 4.9,
      verifiedStudent: true,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80'
    },
    location: 'Central Library Lobby Pickup',
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80',
    description: 'Minor pencil notes in margin, pages intact and clean. Essential reference books for 1st-year engineering curriculum.',
    tags: ['ME 101', 'Calculus', 'Textbook Bundle']
  },
  {
    id: 'used-203',
    title: 'Geared Campus Bicycle with Basket & Lock',
    category: 'electronics',
    price: 2200,
    originalValue: 5500,
    condition: 'Good',
    conditionBadgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
    postedDate: '1 day ago',
    seller: {
      name: 'V. Verma',
      major: 'Electrical Engg, 2nd Year',
      dorm: 'Hostel 6, Room 310',
      rating: 4.8,
      verifiedStudent: true,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    location: 'North Campus Cycle Stand',
    image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80',
    description: 'Sturdy bicycle for riding across campus between lecture halls and labs. Includes front basket and heavy-duty chain lock.',
    tags: ['Bicycle', 'Campus Transport', 'Geared Cycle']
  }
];

export const getUsedItemById = (id) => USED_ITEMS.find((item) => item.id === id);
