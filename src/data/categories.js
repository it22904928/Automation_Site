export const CATEGORIES = [
  {
    id: 'cat-home',
    name: 'Home & Office Services',
    subCategories: [
      { id: '101', name: 'Plumbing', aliases: ['plumber', 'plumbing', 'pipe', 'pipes', 'leak'] },
      { id: '102', name: 'Electrical', aliases: ['electrician', 'electrical', 'wiring', 'lights'] },
      { id: '103', name: 'Carpentry', aliases: ['carpenter', 'carpentry', 'woodwork', 'furniture'] },
      { id: '104', name: 'Painting', aliases: ['painter', 'painting', 'wall'] },
      { id: '105', name: 'Cleaning', aliases: ['cleaner', 'cleaning', 'housekeeping'] },
      { id: '106', name: 'AC & Appliance Repair', aliases: ['ac', 'appliance', 'repair', 'hvac'] }
    ]
  },
  {
    id: 'cat-edu',
    name: 'Education',
    subCategories: [
      { id: '201', name: 'Mathematics', aliases: ['math', 'maths', 'math tutor', 'mathematics', 'algebra', 'calculus'] },
      { id: '202', name: 'Science', aliases: ['science', 'physics', 'chemistry', 'biology', 'science tutor'] },
      { id: '203', name: 'English & Languages', aliases: ['english', 'language', 'ielts', 'spoken english'] },
      { id: '204', name: 'Music & Arts', aliases: ['music', 'guitar', 'piano', 'art'] },
      { id: '205', name: 'Exam Coaching', aliases: ['exam', 'o/l', 'a/l', 'tutor', 'coaching'] }
    ]
  },
  {
    id: 'cat-it',
    name: 'IT & Digital',
    subCategories: [
      { id: '301', name: 'Web/App Development', aliases: ['web', 'app', 'developer', 'react', 'node', 'software', 'full stack'] },
      { id: '302', name: 'QA & Testing', aliases: ['qa', 'testing', 'selenium', 'automation'] },
      { id: '303', name: 'Data & Analytics', aliases: ['data', 'analytics', 'python', 'sql'] },
      { id: '304', name: 'IT Support', aliases: ['it support', 'network', 'computer repair'] }
    ]
  },
  {
    id: 'cat-design',
    name: 'Design',
    subCategories: [
      { id: '401', name: 'UI/UX Design', aliases: ['designer', 'ui', 'ux', 'figma', 'product design', 'ui/ux'] },
      { id: '402', name: 'Graphic Design', aliases: ['graphic', 'logo', 'branding', 'poster', 'designer'] },
      { id: '403', name: 'Interior Design', aliases: ['interior', 'architecture', '3d'] }
    ]
  },
  {
    id: 'cat-friend',
    name: 'Friend',
    subCategories: [
      { id: '501', name: 'Study Buddy', aliases: ['study buddy', 'study', 'exam partner', 'friend'] },
      { id: '502', name: 'Find a Friend', aliases: ['find a friend', 'friend', 'companion', 'hangout', 'hobby'] },
      { id: '503', name: 'Fitness Partner', aliases: ['gym', 'running', 'fitness', 'workout'] }
    ]
  },
  {
    id: 'cat-health',
    name: 'Health & Wellness',
    subCategories: [
      { id: '601', name: 'Personal Training', aliases: ['trainer', 'fitness', 'coach'] },
      { id: '602', name: 'Yoga & Meditation', aliases: ['yoga', 'meditation', 'wellness'] },
      { id: '603', name: 'Nutrition', aliases: ['nutrition', 'diet', 'dietitian'] }
    ]
  }
];

export const CURRENCIES = ['LKR', 'USD', 'EUR', 'GBP', 'AUD', 'INR'];

export const CURRENCY_RATES_FROM_LKR = {
  LKR: 1,
  USD: 0.0033,
  EUR: 0.0031,
  GBP: 0.0026,
  AUD: 0.0051,
  INR: 0.28
};

export const POPULAR_SEARCHES = [
  'Plumber',
  'Electrician',
  'Math Tutor',
  'Study Buddy',
  'Designer'
];

export function findCategoryByName(name) {
  if (!name) return null;
  return CATEGORIES.find((c) => c.name.toLowerCase() === name.trim().toLowerCase()) || null;
}

export function findSubCategoryById(id) {
  if (!id) return null;
  for (const cat of CATEGORIES) {
    const sub = cat.subCategories.find((s) => String(s.id) === String(id));
    if (sub) return { category: cat, subCategory: sub };
  }
  return null;
}

export function findSubCategoryByName(categoryName, subCategoryName) {
  const cat = findCategoryByName(categoryName);
  if (!cat || !subCategoryName) return null;
  const sub = cat.subCategories.find((s) => s.name.toLowerCase() === subCategoryName.trim().toLowerCase());
  return sub ? { category: cat, subCategory: sub } : null;
}

export function formatConvertedRate(amount, fromCurrency = 'LKR', toCurrency = 'LKR') {
  if (amount == null || amount === '' || Number.isNaN(Number(amount))) return '';
  const num = Number(amount);
  const fromRate = CURRENCY_RATES_FROM_LKR[fromCurrency] || 1;
  const toRate = CURRENCY_RATES_FROM_LKR[toCurrency] || 1;
  const inLkr = num / fromRate;
  const converted = inLkr * toRate;
  const rounded = toCurrency === 'LKR' || toCurrency === 'INR'
    ? Math.round(converted).toLocaleString()
    : converted.toFixed(2);
  return `${toCurrency} ${rounded}/hr`;
}
