// Mock data for Traveloop application
// TODO: Replace with real API calls to Spring Boot backend

export const currentUser = {
  id: 1,
  name: 'Aanya Sharma',
  firstName: 'Aanya',
  email: 'aanya.sharma@email.com',
  city: 'Mumbai',
  country: 'India',
  avatar: null,
  memberSince: '2024-01-15',
};

export const trips = [
  {
    id: 1,
    name: 'Bali Getaway',
    destination: 'Bali, Indonesia',
    startDate: '2025-05-20',
    endDate: '2025-05-28',
    status: 'upcoming',
    budget: 85000,
    spent: 62000,
    coverImage: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=600&auto=format',
    cities: ['Bali'],
    travelers: ['Aanya', 'Rohan'],
    description: 'A relaxing beach vacation in beautiful Bali.',
  },
  {
    id: 2,
    name: 'Europe Adventure',
    destination: 'Switzerland, Italy, France',
    startDate: '2025-06-10',
    endDate: '2025-06-25',
    status: 'upcoming',
    budget: 120000,
    spent: 0,
    coverImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&auto=format',
    cities: ['Zurich', 'Milan', 'Paris'],
    travelers: ['Aanya', 'Priya', 'Sam'],
    description: 'Exploring the heart of Europe across three iconic countries.',
  },
  {
    id: 3,
    name: 'Dubai Escape',
    destination: 'Dubai, UAE',
    startDate: '2025-07-05',
    endDate: '2025-07-12',
    status: 'upcoming',
    budget: 65000,
    spent: 0,
    coverImage: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&auto=format',
    cities: ['Dubai'],
    travelers: ['Aanya'],
    description: 'Luxury city break in the desert jewel.',
  },
  {
    id: 4,
    name: 'Goa Beach Trip',
    destination: 'Goa, India',
    startDate: '2025-01-10',
    endDate: '2025-01-15',
    status: 'completed',
    budget: 25000,
    spent: 22000,
    coverImage: 'https://images.unsplash.com/photo-1500049242364-5f500807cdd7?w=600&auto=format',
    cities: ['Goa'],
    travelers: ['Aanya', 'Friends'],
    description: 'Fun beach trip with friends.',
  },
  {
    id: 5,
    name: 'Rajasthan Heritage',
    destination: 'Jaipur, Udaipur, Jodhpur',
    startDate: '2025-03-05',
    endDate: '2025-03-12',
    status: 'completed',
    budget: 35000,
    spent: 31000,
    coverImage: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=600&auto=format',
    cities: ['Jaipur', 'Udaipur', 'Jodhpur'],
    travelers: ['Aanya', 'Rohan'],
    description: 'Royal heritage and forts tour.',
  },
  {
    id: 6,
    name: 'Singapore Layover',
    destination: 'Singapore',
    startDate: '2025-08-15',
    endDate: '2025-08-18',
    status: 'ongoing',
    budget: 40000,
    spent: 18000,
    coverImage: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600&auto=format',
    cities: ['Singapore'],
    travelers: ['Aanya'],
    description: 'Quick stopover in Singapore.',
  },
];

export const popularDestinations = [
  { id: 1, name: 'Santorini', country: 'Greece', rating: 4.8, image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&auto=format', costIndex: 'High' },
  { id: 2, name: 'Tokyo', country: 'Japan', rating: 4.7, image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&auto=format', costIndex: 'High' },
  { id: 3, name: 'Maldives', country: 'Maldives', rating: 4.9, image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=400&auto=format', costIndex: 'Very High' },
  { id: 4, name: 'Switzerland', country: 'Switzerland', rating: 4.8, image: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=400&auto=format', costIndex: 'High' },
  { id: 5, name: 'Bali', country: 'Indonesia', rating: 4.6, image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400&auto=format', costIndex: 'Low' },
  { id: 6, name: 'Paris', country: 'France', rating: 4.7, image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&auto=format', costIndex: 'High' },
];

export const budgetOverview = {
  total: 148500,
  spent: 95230,
  remaining: 53270,
  categories: [
    { name: 'Transport', value: 30, amount: 44000, color: '#3b82f6' },
    { name: 'Stay', value: 30, amount: 44000, color: '#06b6d4' },
    { name: 'Activities', value: 20, amount: 29600, color: '#10b981' },
    { name: 'Food', value: 10, amount: 14800, color: '#f59e0b' },
    { name: 'Shopping', value: 10, amount: 14800, color: '#f97316' },
  ],
};

export const itineraryData = {
  tripId: 1,
  tripName: 'Bali Getaway',
  days: [
    {
      day: 1,
      date: '2025-05-20',
      city: 'Bali',
      activities: [
        { id: 1, name: 'Arrival & Hotel Check-in', time: '14:00', duration: '1h', cost: 0, type: 'Travel', notes: 'Check in after 2pm' },
        { id: 2, name: 'Kuta Beach Sunset', time: '17:00', duration: '2h', cost: 0, type: 'Sightseeing', notes: 'Free entry' },
        { id: 3, name: 'Dinner at Jimbaran Bay', time: '20:00', duration: '1.5h', cost: 2500, type: 'Food', notes: 'Seafood dinner on the beach' },
      ],
    },
    {
      day: 2,
      date: '2025-05-21',
      city: 'Bali',
      activities: [
        { id: 4, name: 'Tanah Lot Temple', time: '09:00', duration: '3h', cost: 1500, type: 'Sightseeing', notes: 'Dress code required' },
        { id: 5, name: 'Ubud Art Market', time: '13:00', duration: '2h', cost: 3000, type: 'Shopping', notes: 'Bargain available' },
        { id: 6, name: 'Tegallalang Rice Terraces', time: '16:00', duration: '1.5h', cost: 500, type: 'Sightseeing', notes: 'Scenic views' },
      ],
    },
  ],
};

export const packingItems = {
  tripId: 1,
  tripName: 'Bali Getaway',
  categories: [
    {
      id: 'documents',
      name: 'Documents',
      items: [
        { id: 1, name: 'Passport', packed: true },
        { id: 2, name: 'Flight Tickets (printed)', packed: false },
        { id: 3, name: 'Travel Insurance', packed: false },
        { id: 4, name: 'Hotel Booking Confirmation', packed: false },
      ],
    },
    {
      id: 'clothing',
      name: 'Clothing',
      items: [
        { id: 5, name: 'Casual Shirts', packed: true },
        { id: 6, name: 'Trousers / Jeans', packed: false },
        { id: 7, name: 'Comfortable Walking Shoes', packed: false },
        { id: 8, name: 'Light Jacket / Windbreaker', packed: false },
      ],
    },
    {
      id: 'electronics',
      name: 'Electronics',
      items: [
        { id: 9, name: 'Phone Charger', packed: true },
        { id: 10, name: 'Universal Power Adapter', packed: false },
        { id: 11, name: 'Earphone / Headphones', packed: false },
      ],
    },
  ],
};

export const tripNotes = [
  { id: 1, tripId: 1, title: 'Hotel check-in details - Bali stop', body: 'Check in after 2pm, room 302, breakfast included (7-10am)', day: 1, date: '2025-05-20', stop: 'Kuta' },
  { id: 2, tripId: 1, title: 'Restaurant Reservation - Jimbaran', body: 'Table for 2 at 8pm. Name: Aanya. Confirm by calling +62-XXX', day: 1, date: '2025-05-20', stop: 'Kuta' },
  { id: 3, tripId: 1, title: 'Tanah Lot Temple Entry', body: 'Entry fee: ₹1500. Carry sarong or rent there. Best time: 6pm for sunset.', day: 2, date: '2025-05-21', stop: 'Ubud' },
];

export const communityPosts = [
  {
    id: 1,
    user: { name: 'Riya Mehta', avatar: null, city: 'Delhi' },
    tripName: 'Southeast Asia Backpack',
    description: 'Just completed my 21-day backpacking trip across Thailand, Vietnam and Cambodia. Budget: ₹85,000 all-in. AMA!',
    likes: 124,
    comments: 32,
    date: '2025-05-01',
    tags: ['backpacking', 'budget', 'asia'],
  },
  {
    id: 2,
    user: { name: 'Karan Singh', avatar: null, city: 'Bangalore' },
    tripName: 'Swiss Alps Winter',
    description: 'Did the Interlaken + Jungfraujoch route in February. Snow was unreal. Happy to share my 10-day itinerary.',
    likes: 89,
    comments: 18,
    date: '2025-04-25',
    tags: ['europe', 'winter', 'adventure'],
  },
  {
    id: 3,
    user: { name: 'Priya Nair', avatar: null, city: 'Chennai' },
    tripName: 'Maldives Honeymoon',
    description: 'Found an amazing overwater bungalow deal for under ₹1.5L per person. Worth every rupee! Sharing tips.',
    likes: 201,
    comments: 45,
    date: '2025-04-18',
    tags: ['luxury', 'beach', 'honeymoon'],
  },
  {
    id: 4,
    user: { name: 'Arjun Verma', avatar: null, city: 'Pune' },
    tripName: 'Rajasthan Road Trip',
    description: '7 cities in 10 days by road. Jaipur → Pushkar → Jodhpur → Jaisalmer → Udaipur. Epic journey!',
    likes: 156,
    comments: 27,
    date: '2025-04-10',
    tags: ['roadtrip', 'india', 'heritage'],
  },
];

export const invoiceData = {
  invoiceId: 'INV-xyz-30290',
  generatedDate: '2025-05-20',
  tripId: 1,
  tripName: 'Trip to Europe Adventure',
  tripImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&auto=format',
  dates: 'May 28 – Jun 08, 2025',
  cities: '9 cities',
  createdBy: 'Aanya',
  travelers: ['Aanya', 'Arjun', 'Jerry', 'Cristina'],
  paymentStatus: 'pending',
  totalBudget: 120000,
  totalSpent: 122000,
  lineItems: [
    { id: 1, category: 'Hotel', description: 'Hotel booking Paris', qty: '3 nights', unitCost: 3000, amount: 9000 },
    { id: 2, category: 'Travel', description: 'Flight bookings (DEL → PAR)', qty: '1', unitCost: 12000, amount: 12000 },
    { id: 3, category: 'Activities', description: 'Eiffel Tower + Louvre tickets', qty: '4 persons', unitCost: 2500, amount: 10000 },
    { id: 4, category: 'Food', description: 'Meal allowance per day', qty: '10 days', unitCost: 2000, amount: 20000 },
    { id: 5, category: 'Hotel', description: 'Hotel booking Zurich', qty: '4 nights', unitCost: 4500, amount: 18000 },
    { id: 6, category: 'Transport', description: 'Eurail Pass', qty: '4 persons', unitCost: 8000, amount: 32000 },
  ],
  subtotal: 101000,
  tax: 5050,
  discount: 500,
  grandTotal: 105550,
};

export const adminStats = {
  totalUsers: 1248,
  totalTrips: 3574,
  activeUsers: 342,
  revenue: 892500,
  topCities: [
    { city: 'Bali, Indonesia', trips: 342, growth: '+12%' },
    { city: 'Paris, France', trips: 289, growth: '+8%' },
    { city: 'Tokyo, Japan', trips: 256, growth: '+15%' },
    { city: 'Dubai, UAE', trips: 198, growth: '+5%' },
    { city: 'Singapore', trips: 176, growth: '+10%' },
  ],
  topActivities: [
    { activity: 'Beach & Water Sports', count: 892, category: 'Adventure' },
    { activity: 'City Sightseeing Tours', count: 756, category: 'Culture' },
    { activity: 'Food & Culinary Tours', count: 634, category: 'Food' },
    { activity: 'Hiking & Trekking', count: 498, category: 'Adventure' },
    { activity: 'Museum Visits', count: 412, category: 'Culture' },
  ],
  monthlyTrend: [
    { month: 'Jan', users: 820, trips: 240 },
    { month: 'Feb', users: 932, trips: 280 },
    { month: 'Mar', users: 1010, trips: 310 },
    { month: 'Apr', users: 1100, trips: 350 },
    { month: 'May', users: 1248, trips: 420 },
  ],
};

export const cities = [
  { id: 1, name: 'Bali', country: 'Indonesia', region: 'Asia', costIndex: 'Low', popularity: 95, description: 'Tropical paradise with stunning temples, rice terraces and beaches.' },
  { id: 2, name: 'Paris', country: 'France', region: 'Europe', costIndex: 'High', popularity: 98, description: 'City of light, love and world-class art and cuisine.' },
  { id: 3, name: 'Tokyo', country: 'Japan', region: 'Asia', costIndex: 'High', popularity: 96, description: 'Futuristic metropolis blending tradition and innovation.' },
  { id: 4, name: 'Dubai', country: 'UAE', region: 'Middle East', costIndex: 'High', popularity: 90, description: 'Gleaming skyscrapers, luxury malls and desert adventures.' },
  { id: 5, name: 'Singapore', country: 'Singapore', region: 'Asia', costIndex: 'High', popularity: 88, description: 'Clean, modern city-state famous for food and gardens.' },
  { id: 6, name: 'Rome', country: 'Italy', region: 'Europe', costIndex: 'Medium', popularity: 94, description: 'Eternal city of ancient ruins, art and great pasta.' },
  { id: 7, name: 'New York', country: 'USA', region: 'Americas', costIndex: 'Very High', popularity: 97, description: 'The city that never sleeps — art, culture and energy.' },
  { id: 8, name: 'Bangkok', country: 'Thailand', region: 'Asia', costIndex: 'Low', popularity: 87, description: 'Vibrant street food, temples and nightlife.' },
];

export const activities = [
  { id: 1, name: 'Snorkeling at Nusa Penida', city: 'Bali', type: 'Adventure', duration: '4h', cost: 3500, rating: 4.8, description: 'Swim with manta rays and explore colorful reefs.' },
  { id: 2, name: 'Eiffel Tower Visit', city: 'Paris', type: 'Sightseeing', duration: '2h', cost: 2000, rating: 4.7, description: 'Iconic tower with panoramic city views.' },
  { id: 3, name: 'Tsukiji Fish Market Tour', city: 'Tokyo', type: 'Food', duration: '3h', cost: 1500, rating: 4.6, description: 'Explore the world-famous fish market and taste fresh sushi.' },
  { id: 4, name: 'Desert Safari', city: 'Dubai', type: 'Adventure', duration: '6h', cost: 5000, rating: 4.9, description: 'Dune bashing, camel riding and traditional BBQ dinner.' },
  { id: 5, name: 'Gardens by the Bay', city: 'Singapore', type: 'Sightseeing', duration: '3h', cost: 1800, rating: 4.7, description: 'Futuristic garden with iconic Supertree Grove.' },
  { id: 6, name: 'Colosseum Guided Tour', city: 'Rome', type: 'Culture', duration: '2.5h', cost: 2500, rating: 4.8, description: 'Explore the ancient Roman amphitheater with an expert guide.' },
];
