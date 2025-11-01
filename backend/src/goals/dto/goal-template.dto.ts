export interface GoalTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  targetAmount: number;
  icon: string;
  suggestedMonthlyDeposit?: number;
}

export const GOAL_TEMPLATES: GoalTemplate[] = [
  {
    id: 'vacation',
    name: 'Vacation',
    description: 'Save for your dream vacation or travel adventure',
    category: 'Travel',
    targetAmount: 5000,
    icon: '🏖️',
    suggestedMonthlyDeposit: 417,
  },
  {
    id: 'car',
    name: 'Car Down Payment',
    description: 'Save for a down payment on your new car',
    category: 'Transportation',
    targetAmount: 10000,
    icon: '🚗',
    suggestedMonthlyDeposit: 833,
  },
  {
    id: 'house',
    name: 'House Down Payment',
    description: 'Save for a down payment on your dream home',
    category: 'Real Estate',
    targetAmount: 50000,
    icon: '🏠',
    suggestedMonthlyDeposit: 2083,
  },
  {
    id: 'wedding',
    name: 'Wedding',
    description: 'Save for your special day',
    category: 'Life Event',
    targetAmount: 20000,
    icon: '💍',
    suggestedMonthlyDeposit: 1667,
  },
  {
    id: 'education',
    name: 'Education Fund',
    description: 'Save for college, courses, or skill development',
    category: 'Education',
    targetAmount: 15000,
    icon: '🎓',
    suggestedMonthlyDeposit: 625,
  },
  {
    id: 'emergency',
    name: 'Emergency Fund',
    description: 'Build a safety net for 3-6 months of expenses',
    category: 'Financial Security',
    targetAmount: 10000,
    icon: '🚨',
    suggestedMonthlyDeposit: 833,
  },
  {
    id: 'holiday',
    name: 'Holiday Shopping',
    description: 'Save for gifts and holiday celebrations',
    category: 'Seasonal',
    targetAmount: 2000,
    icon: '🎁',
    suggestedMonthlyDeposit: 167,
  },
  {
    id: 'laptop',
    name: 'New Laptop',
    description: 'Save for a new computer or tech upgrade',
    category: 'Technology',
    targetAmount: 2500,
    icon: '💻',
    suggestedMonthlyDeposit: 417,
  },
  {
    id: 'furniture',
    name: 'Home Furniture',
    description: 'Save for new furniture or home improvements',
    category: 'Home',
    targetAmount: 5000,
    icon: '🛋️',
    suggestedMonthlyDeposit: 417,
  },
  {
    id: 'business',
    name: 'Start a Business',
    description: 'Save seed money for your business venture',
    category: 'Entrepreneurship',
    targetAmount: 25000,
    icon: '💼',
    suggestedMonthlyDeposit: 2083,
  },
  {
    id: 'bike',
    name: 'Motorcycle/Bike',
    description: 'Save for a motorcycle or bicycle',
    category: 'Transportation',
    targetAmount: 8000,
    icon: '🏍️',
    suggestedMonthlyDeposit: 667,
  },
  {
    id: 'pet',
    name: 'Pet Adoption',
    description: 'Save for adoption fees and initial pet care costs',
    category: 'Pets',
    targetAmount: 1500,
    icon: '🐕',
    suggestedMonthlyDeposit: 250,
  },
];

