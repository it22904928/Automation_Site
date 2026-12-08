// Seeded profiles, accounts, requests, and conversations designed to support all end-to-end user journeys.

export const DEFAULT_AVATAR_SVG = (initials, bg = '#2563eb') =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="80" fill="${bg}"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="56" font-weight="700">${initials}</text>
    </svg>`
  )}`;

export const SEED_PROFESSIONALS = [
  // IMPORTANT: First default card on /search has "Friend > Study Buddy" so MessageRequest flows match the expected service format.
  {
    id: '101',
    userId: 201,
    email: 'kavindi.study@example.com',
    displayName: 'Kavindi Perera',
    role: 'both',
    gender: 'female',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Colombo',
    primaryWorkArea: 'Colombo',
    preferredSurroundingAreas: 'Nugegoda, Dehiwala, Rajagiriya',
    category: 'Friend',
    subCategory: 'Study Buddy',
    subCategoryId: '501',
    specialties: [
      { category: 'Friend', subCategory: 'Study Buddy', subCategoryId: '501' },
      { category: 'Friend', subCategory: 'Find a Friend', subCategoryId: '502' }
    ],
    experienceYears: 3,
    hourlyRate: 0,
    rateCurrency: 'LKR',
    rating: 4.9,
    reviewCount: 24,
    serviceRadiusKm: 15,
    serviceLocation: { lat: 6.9271, lng: 79.8612 },
    tags: ['study buddy', 'pomodoro', 'university', 'exams', 'colombo'],
    bio: 'Computer Science undergraduate looking for motivated study buddies in Colombo for evening library sessions, exam prep, and collaborative coding.',
    avatarUrl: DEFAULT_AVATAR_SVG('KP', '#7c3aed'),
    lastWorks: [
      {
        title: 'Final Year Study Group',
        description: 'Organized weekly algorithms and software QA revision workshops with 12 peers.',
        images: []
      }
    ],
    preferredWorks: []
  },
  {
    id: '102',
    userId: 202,
    email: 'nuwan.plumbing@example.com',
    displayName: 'Nuwan Bandara',
    role: 'professional',
    gender: 'male',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Colombo',
    primaryWorkArea: 'Colombo',
    preferredSurroundingAreas: 'Colombo 05, Nugegoda, Battaramulla, Maharagama',
    category: 'Home & Office Services',
    subCategory: 'Plumbing',
    subCategoryId: '101',
    specialties: [
      { category: 'Home & Office Services', subCategory: 'Plumbing', subCategoryId: '101' }
    ],
    experienceYears: 8,
    hourlyRate: 2200,
    rateCurrency: 'LKR',
    rating: 4.8,
    reviewCount: 41,
    serviceRadiusKm: 20,
    serviceLocation: { lat: 6.9061, lng: 79.8706 },
    tags: ['plumber', 'plumbing', 'pipe repair', 'bathroom fitting', 'emergency'],
    bio: 'Certified residential and commercial plumber serving Colombo with 8+ years of experience in leak detection, bathroom renovations, and water pump systems.',
    avatarUrl: DEFAULT_AVATAR_SVG('NB', '#0284c7'),
    lastWorks: [
      {
        title: 'Colombo 05 Kitchen & Bath Pipe Overhaul',
        description: 'Replaced galvanized piping with modern PPR lines and installed pressure boosters.',
        images: []
      }
    ],
    preferredWorks: [
      {
        title: 'Solar Hot Water Installation',
        description: 'Complete rooftop solar hot water plumbing for a 3-story home.',
        images: []
      }
    ]
  },
  {
    id: '103',
    userId: 203,
    email: 'chathura.plumbing@example.com',
    displayName: 'Chathura Senanayake',
    role: 'professional',
    gender: 'male',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Kandy',
    primaryWorkArea: 'Kandy',
    preferredSurroundingAreas: 'Peradeniya, Katugastota, Kundasale',
    category: 'Home & Office Services',
    subCategory: 'Plumbing',
    subCategoryId: '101',
    specialties: [
      { category: 'Home & Office Services', subCategory: 'Plumbing', subCategoryId: '101' }
    ],
    experienceYears: 6,
    hourlyRate: 1800,
    rateCurrency: 'LKR',
    rating: 4.5,
    reviewCount: 19,
    serviceRadiusKm: 25,
    serviceLocation: { lat: 7.2906, lng: 80.6337 },
    tags: ['plumber', 'plumbing', 'kandy', 'water tank', 'drainage'],
    bio: 'Reliable Kandy-based plumbing specialist for overhead tanks, drainage unblocking, and full house plumbing maintenance.',
    avatarUrl: DEFAULT_AVATAR_SVG('CS', '#0d9488'),
    lastWorks: [],
    preferredWorks: []
  },
  {
    id: '104',
    userId: 204,
    email: 'ruwan.math@example.com',
    displayName: 'Ruwan Jayasinghe',
    role: 'professional',
    gender: 'male',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Colombo',
    primaryWorkArea: 'Colombo',
    preferredSurroundingAreas: 'Mount Lavinia, Dehiwala, Moratuwa',
    category: 'Education',
    subCategory: 'Mathematics',
    subCategoryId: '201',
    specialties: [
      { category: 'Education', subCategory: 'Mathematics', subCategoryId: '201' },
      { category: 'Education', subCategory: 'Exam Coaching', subCategoryId: '205' }
    ],
    experienceYears: 10,
    hourlyRate: 3000,
    rateCurrency: 'LKR',
    rating: 4.9,
    reviewCount: 58,
    serviceRadiusKm: 18,
    serviceLocation: { lat: 6.8649, lng: 79.8997 },
    tags: ['math tutor', 'mathematics', 'combined maths', 'o/l', 'a/l', 'calculus'],
    bio: 'Experienced Mathematics tutor specializing in O/L, A/L Combined Maths, and Cambridge IGCSE Mathematics with individual study plans.',
    avatarUrl: DEFAULT_AVATAR_SVG('RJ', '#4f46e5'),
    lastWorks: [
      {
        title: 'A/L Combined Maths Revision Bootcamp',
        description: 'Helped 18 students improve mock exam grades by two letter grades in 10 weeks.',
        images: []
      }
    ],
    preferredWorks: []
  },
  {
    id: '105',
    userId: 205,
    email: 'saman.electric@example.com',
    displayName: 'Saman Wickramasinghe',
    role: 'professional',
    gender: 'male',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Kandy',
    primaryWorkArea: 'Kandy',
    preferredSurroundingAreas: 'Peradeniya, Gampola, Digana',
    category: 'Home & Office Services',
    subCategory: 'Electrical',
    subCategoryId: '102',
    specialties: [
      { category: 'Home & Office Services', subCategory: 'Electrical', subCategoryId: '102' }
    ],
    experienceYears: 9,
    hourlyRate: 2400,
    rateCurrency: 'LKR',
    rating: 4.7,
    reviewCount: 33,
    serviceRadiusKm: 20,
    serviceLocation: { lat: 7.2955, lng: 80.6356 },
    tags: ['electrician', 'electrical', 'wiring', 'breaker panel', 'solar'],
    bio: 'Licensed electrician handling residential rewiring, circuit breaker upgrades, inverter setups, and LED lighting design.',
    avatarUrl: DEFAULT_AVATAR_SVG('SW', '#d97706'),
    lastWorks: [],
    preferredWorks: []
  },
  {
    id: '106',
    userId: 206,
    email: 'dilini.design@example.com',
    displayName: 'Dilini Fernando',
    role: 'both',
    gender: 'female',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Colombo',
    primaryWorkArea: 'Colombo',
    preferredSurroundingAreas: 'Colombo 03, Rajagiriya, Pelawatte',
    category: 'Design',
    subCategory: 'UI/UX Design',
    subCategoryId: '401',
    specialties: [
      { category: 'Design', subCategory: 'UI/UX Design', subCategoryId: '401' },
      { category: 'Design', subCategory: 'Graphic Design', subCategoryId: '402' }
    ],
    experienceYears: 5,
    hourlyRate: 4500,
    rateCurrency: 'LKR',
    rating: 4.8,
    reviewCount: 29,
    serviceRadiusKm: 25,
    serviceLocation: { lat: 6.9147, lng: 79.8576 },
    tags: ['designer', 'ui/ux', 'figma', 'design systems', 'branding'],
    bio: 'Product designer crafting clean mobile apps, web dashboards, and brand identities using Figma and interactive prototypes.',
    avatarUrl: DEFAULT_AVATAR_SVG('DF', '#db2777'),
    lastWorks: [],
    preferredWorks: []
  },
  {
    id: '107',
    userId: 207,
    email: 'tharindu.dev@example.com',
    displayName: 'Tharindu Silva',
    role: 'professional',
    gender: 'male',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Galle',
    primaryWorkArea: 'Galle',
    preferredSurroundingAreas: 'Unawatuna, Matara, Hikkaduwa',
    category: 'IT & Digital',
    subCategory: 'Web/App Development',
    subCategoryId: '301',
    specialties: [
      { category: 'IT & Digital', subCategory: 'Web/App Development', subCategoryId: '301' },
      { category: 'IT & Digital', subCategory: 'QA & Testing', subCategoryId: '302' }
    ],
    experienceYears: 6,
    hourlyRate: 5000,
    rateCurrency: 'LKR',
    rating: 4.9,
    reviewCount: 44,
    serviceRadiusKm: 30,
    serviceLocation: { lat: 6.0329, lng: 80.2168 },
    tags: ['react', 'node', 'web development', 'qa', 'full stack'],
    bio: 'Full-stack React and Node.js developer building fast web applications, REST APIs, and automated end-to-end test suites.',
    avatarUrl: DEFAULT_AVATAR_SVG('TS', '#059669'),
    lastWorks: [],
    preferredWorks: []
  },
  {
    id: '108',
    userId: 208,
    email: 'nimali.friend@example.com',
    displayName: 'Nimali Gunasekara',
    role: 'both',
    gender: 'female',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Kandy',
    primaryWorkArea: 'Kandy',
    preferredSurroundingAreas: 'Peradeniya, Katugastota',
    category: 'Friend',
    subCategory: 'Find a Friend',
    subCategoryId: '502',
    specialties: [
      { category: 'Friend', subCategory: 'Find a Friend', subCategoryId: '502' },
      { category: 'Friend', subCategory: 'Study Buddy', subCategoryId: '501' }
    ],
    experienceYears: 2,
    hourlyRate: 0,
    rateCurrency: 'LKR',
    rating: 4.6,
    reviewCount: 15,
    serviceRadiusKm: 15,
    serviceLocation: { lat: 7.2844, lng: 80.6310 },
    tags: ['friend', 'coffee', 'hiking', 'book club', 'study buddy'],
    bio: 'Always happy to meet new people in Kandy for weekend hikes, book club meetups, and focused café study sessions.',
    avatarUrl: DEFAULT_AVATAR_SVG('NG', '#ea580c'),
    lastWorks: [],
    preferredWorks: []
  },
  {
    id: '109',
    userId: 209,
    email: 'anura.plumbing@example.com',
    displayName: 'Anura Kumara',
    role: 'professional',
    gender: 'male',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Galle',
    primaryWorkArea: 'Galle',
    preferredSurroundingAreas: 'Matara, Weligama',
    category: 'Home & Office Services',
    subCategory: 'Plumbing',
    subCategoryId: '101',
    specialties: [
      { category: 'Home & Office Services', subCategory: 'Plumbing', subCategoryId: '101' }
    ],
    experienceYears: 11,
    hourlyRate: 1900,
    rateCurrency: 'LKR',
    rating: 3.8,
    reviewCount: 12,
    serviceRadiusKm: 35,
    serviceLocation: { lat: 6.0535, lng: 80.2210 },
    tags: ['plumber', 'plumbing', 'galle', 'matara'],
    bio: 'Dependable southern province plumber for home pipe repairs, sink fittings, and garden irrigation.',
    avatarUrl: DEFAULT_AVATAR_SVG('AK', '#2563eb'),
    lastWorks: [],
    preferredWorks: []
  },
  {
    id: '110',
    userId: 210,
    email: 'hashini.math@example.com',
    displayName: 'Hashini Wijesinghe',
    role: 'professional',
    gender: 'female',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Kandy',
    primaryWorkArea: 'Kandy',
    preferredSurroundingAreas: 'Peradeniya, Kurunegala',
    category: 'Education',
    subCategory: 'Mathematics',
    subCategoryId: '201',
    specialties: [
      { category: 'Education', subCategory: 'Mathematics', subCategoryId: '201' }
    ],
    experienceYears: 4,
    hourlyRate: 2500,
    rateCurrency: 'LKR',
    rating: 4.7,
    reviewCount: 21,
    serviceRadiusKm: 15,
    serviceLocation: { lat: 7.2912, lng: 80.6350 },
    tags: ['math tutor', 'mathematics', 'geometry', 'trigonometry'],
    bio: 'Patient and structured Mathematics teacher offering online and in-person classes in Kandy.',
    avatarUrl: DEFAULT_AVATAR_SVG('HW', '#0891b2'),
    lastWorks: [],
    preferredWorks: []
  }
];

export const SEED_USERS = [
  {
    id: 'user-1',
    numericId: 1,
    email: 'fahadazeez2021@gmail.com',
    password: 'Qwaszx1290*',
    greetingName: 'fahadazeez',
    displayName: 'Fahad Azeez',
    role: 'seeker',
    gender: 'male',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Colombo',
    bio: 'Hello World',
    avatarUrl: DEFAULT_AVATAR_SVG('FA', '#1d4ed8'),
    specialties: [
      { category: 'Education', subCategory: 'Mathematics', subCategoryId: '201' }
    ],
    tags: ['react', 'qa'],
    experienceYears: '3',
    hourlyRate: '2500',
    rateCurrency: 'LKR',
    serviceRadiusKm: '15',
    primaryWorkArea: 'Colombo 01',
    preferredSurroundingAreas: 'Colombo Fort',
    serviceLocation: { lat: 5.9549, lng: 80.555 },
    lastWorks: [],
    preferredWorks: [],
    acceptedSeekerTerms: true,
    acceptedProfessionalTerms: true
  },
  {
    id: 'user-2',
    numericId: 2,
    email: 'piyumick8789@gmail.com',
    password: 'Test@123',
    greetingName: 'piyumick',
    displayName: 'Piyumi',
    role: 'both',
    gender: 'female',
    countryCode: 'LK',
    country: 'Sri Lanka',
    city: 'Kurunegala',
    bio: 'QA enthusiast and community member.',
    avatarUrl: DEFAULT_AVATAR_SVG('PI', '#7c3aed'),
    specialties: [
      { category: 'IT & Digital', subCategory: 'QA & Testing', subCategoryId: '302' }
    ],
    tags: ['qa', 'selenium'],
    experienceYears: '2',
    hourlyRate: '2000',
    rateCurrency: 'LKR',
    serviceRadiusKm: '10',
    primaryWorkArea: 'Colombo',
    preferredSurroundingAreas: 'Nugegoda',
    serviceLocation: { lat: 6.9271, lng: 79.8612 },
    lastWorks: [],
    preferredWorks: [],
    acceptedSeekerTerms: true,
    acceptedProfessionalTerms: true
  }
];

export const SEED_INCOMING_REQUESTS = [
  {
    id: 'inc-1',
    date: '2026-12-06',
    seekerUserId: 201,
    seekerName: 'Kavindi Perera',
    purpose: 'friendship',
    service: 'Friend > Study Buddy',
    message: 'Hi! Would you like to join our weekend software testing study session?',
    status: 'pending',
    chatId: null
  },
  {
    id: 'inc-2',
    date: '2026-12-05',
    seekerUserId: 204,
    seekerName: 'Ruwan Jayasinghe',
    purpose: 'consultation',
    service: 'Education > Mathematics',
    message: 'Looking for feedback on our online tutoring platform setup.',
    status: 'pending',
    chatId: null
  },
  {
    id: 'inc-3',
    date: '2026-12-04',
    seekerUserId: 206,
    seekerName: 'Dilini Fernando',
    purpose: 'service',
    service: 'Design > UI/UX Design',
    message: 'Hi Fahad, can we collaborate on the dashboard redesign?',
    status: 'approved',
    chatId: 'chat-206'
  },
  {
    id: 'inc-4',
    date: '2026-12-03',
    seekerUserId: 207,
    seekerName: 'Tharindu Silva',
    purpose: 'service',
    service: 'IT & Digital > Web/App Development',
    message: 'Could you review our pull request for the checkout module?',
    status: 'pending',
    chatId: null
  }
];

export const SEED_SENT_REQUESTS = [
  {
    id: 'sent-1',
    date: '2026-12-05',
    recipientId: '102',
    recipientUserId: 202,
    recipientName: 'Nuwan Bandara',
    purpose: 'service',
    service: 'Home & Office Services > Plumbing',
    message: 'Need a quote for fixing a leaking kitchen pipe in Colombo 05.',
    status: 'approved',
    chatId: 'chat-202'
  },
  {
    id: 'sent-2',
    date: '2026-12-06',
    recipientId: '104',
    recipientUserId: 204,
    recipientName: 'Ruwan Jayasinghe',
    purpose: 'service',
    service: 'Education > Mathematics',
    message: 'Interested in weekly A/L Combined Maths tutoring sessions.',
    status: 'pending',
    chatId: null
  }
];

export const SEED_CHATS = [
  {
    id: 'chat-202',
    peerUserId: 202,
    peerName: 'Nuwan Bandara',
    peerSubtitle: 'Plumbing - Colombo',
    avatarUrl: DEFAULT_AVATAR_SVG('NB', '#0284c7'),
    messages: [
      {
        id: 'm-1',
        sender: 'me',
        text: 'Hi Nuwan, are you available this Saturday morning to inspect our kitchen pipe?',
        timestamp: '2026-12-05 10:15'
      },
      {
        id: 'm-2',
        sender: 'peer',
        text: 'Hello! Yes, I can come around 9:30 AM. Please share your exact location pin.',
        timestamp: '2026-12-05 10:22'
      }
    ]
  },
  {
    id: 'chat-206',
    peerUserId: 206,
    peerName: 'Dilini Fernando',
    peerSubtitle: 'UI/UX Design - Colombo',
    avatarUrl: DEFAULT_AVATAR_SVG('DF', '#db2777'),
    messages: [
      {
        id: 'm-3',
        sender: 'peer',
        text: 'Thanks for approving my request! I have shared the initial Figma wireframes.',
        timestamp: '2026-12-04 16:40'
      },
      {
        id: 'm-4',
        sender: 'me',
        text: 'Looks super clean! Let us review the responsive breakpoints tomorrow.',
        timestamp: '2026-12-04 17:05'
      }
    ]
  }
];
