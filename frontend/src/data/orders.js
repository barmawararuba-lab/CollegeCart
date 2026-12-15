export const MOCK_ORDERS = [
  {
    id: 'ORD-84920',
    date: '2026-11-18T14:30:00Z',
    status: 'In Transit', // 'Placed' | 'Processing' | 'In Transit' | 'Ready for Pickup' | 'Delivered'
    currentStep: 3, // 1 to 4
    estimatedDelivery: 'Today by 5:00 PM',
    deliveryLocation: 'West Hostel Hub — Locker #14',
    pickupCode: 'CC-9204',
    totalAmount: 1998,
    paymentMethod: 'Campus Pay Card (•••• 4821)',
    items: [
      {
        id: 'prod-102',
        name: 'Wireless Active Noise-Canceling Earbuds',
        price: 1499,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-108',
        name: 'Insulated Stainless Steel University Water Bottle (1L)',
        price: 499,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80'
      }
    ],
    timeline: [
      { step: 1, title: 'Order Placed', time: 'Yesterday, 2:30 PM', completed: true },
      { step: 2, title: 'Verified & Packed', time: 'Yesterday, 4:15 PM', completed: true },
      { step: 3, title: 'In Transit to Hub', time: 'Today, 9:00 AM', completed: true },
      { step: 4, title: 'Ready for Pickup', time: 'Estimated 5:00 PM', completed: false }
    ]
  },
  {
    id: 'ORD-73104',
    date: '2026-11-10T10:15:00Z',
    status: 'Delivered',
    currentStep: 4,
    estimatedDelivery: 'Delivered on Nov 10',
    deliveryLocation: 'Student Union Pickup Kiosk',
    pickupCode: 'COMPLETED',
    totalAmount: 1348,
    paymentMethod: 'UPI / Campus Pay',
    items: [
      {
        id: 'prod-104',
        name: 'Casio FX-991ES Plus 2nd Edition Scientific Calculator',
        price: 999,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=800&q=80'
      },
      {
        id: 'prod-106',
        name: 'Midnight Study Snack & Energy Survival Pack',
        price: 349,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=800&q=80'
      }
    ],
    timeline: [
      { step: 1, title: 'Order Placed', time: 'Nov 10, 10:15 AM', completed: true },
      { step: 2, title: 'Verified & Packed', time: 'Nov 10, 11:00 AM', completed: true },
      { step: 3, title: 'In Transit to Hub', time: 'Nov 10, 1:20 PM', completed: true },
      { step: 4, title: 'Delivered to Student', time: 'Nov 10, 2:45 PM', completed: true }
    ]
  }
];
