/**
 * Centralized fallback / default knowledge base for TTZ Fitness Assistant.
 * Live values from the Admin Panel (SiteSettingsContext) always override these defaults.
 */

export const DEFAULT_MEMBERSHIP_PLANS = [
  {
    id: 'plan-1m',
    duration: '1 Month',
    price: '₹999',
    bonus: '',
    description: 'Flexible monthly access',
    features: ['All Equipment Access', 'Group Classes', 'Nutrition Guidance', 'Locker Facility'],
    popular: false,
    enabled: true,
    sort_order: 0,
  },
  {
    id: 'plan-3m',
    duration: '3 Months',
    price: '₹2,499',
    bonus: '1 Month Free',
    description: 'Quarter transformation plan',
    features: ['All Equipment Access', 'Group Classes', 'Nutrition Guidance', 'Locker Facility'],
    popular: false,
    enabled: true,
    sort_order: 1,
  },
  {
    id: 'plan-6m',
    duration: '6 Months',
    price: '₹4,499',
    bonus: '2 Months Free',
    description: 'Best value transformation plan',
    features: ['All Equipment Access', 'Group Classes', 'Nutrition Guidance', 'Locker Facility'],
    popular: true,
    enabled: true,
    sort_order: 2,
  },
  {
    id: 'plan-12m',
    duration: '12 Months',
    price: '₹7,999',
    bonus: '3 Months Free',
    description: 'Full-year commitment',
    features: ['All Equipment Access', 'Group Classes', 'Nutrition Guidance', 'Locker Facility'],
    popular: false,
    enabled: true,
    sort_order: 3,
  },
];

export const DEFAULT_CHATBOT_CONFIG = {
  enabled: true,
  assistantName: 'TTZ Fitness Assistant',
  welcomeMessage:
    "Hey! Welcome to TTZ Fitness 👋\n\nI'm your virtual fitness assistant. Looking for membership details, our Ladies' Fitness Floor, gym facilities or anything else?\n\nI'm here to help you!",
  quickRepliesEnabled: true,
  whatsappHandoffEnabled: true,
  whatsappDefaultMessage:
    'Hello TTZ Fitness! I visited your website and would like to know more about your gym and membership plans.',
  historyEnabled: true,
  unknownFallbackMessage:
    "That's a good question! I don't have verified information about that right now.\n\nOur TTZ Fitness team can help you with this directly.",
  ladiesFloorInfo:
    "TTZ Fitness has a dedicated Ladies' Fitness Floor designed to provide women with a comfortable and dedicated workout environment.\n\nWould you like to know more about our gym or membership plans?",
  unisexGymInfo:
    "TTZ Fitness – The Transformation Zone operates as a unisex gym with a separate dedicated Ladies' Fitness Floor, so every member can train comfortably.",
  facilitiesInfo:
    'TTZ Fitness offers weight training, cardio, personal training, nutrition guidance, and group classes (Yoga, Zumba, Aerobics, Meditation), along with locker facilities.\n\nFor the latest details about specific equipment, please contact our team directly on WhatsApp.',
  personalTrainingInfo:
    'TTZ Fitness offers one-on-one personal training and nutrition coaching tailored to your goals. For trainer availability and personal training details, please connect with our team on WhatsApp or call us.',
  faqs: [],
};

export const INITIAL_QUICK_REPLIES = [
  'Membership Plans',
  "Ladies' Fitness Floor",
  'Gym Timings',
  'Facilities',
  'Location',
  'Contact Us',
];

export const GENERAL_FITNESS_FAQS = [
  {
    id: 'faq-beginner',
    keywords: ['beginner', 'start exercising', 'how to start', 'new to gym', 'first time', 'shuru'],
    answer:
      'For beginners, start with 3–4 manageable sessions per week focusing on basic movement patterns, light-to-moderate resistance, and proper form rather than heavy weights. Our coaches at TTZ Fitness can guide you through a safe introductory routine.',
  },
  {
    id: 'faq-warmup',
    keywords: ['warm up', 'warmup', 'warming up', 'stretching before'],
    answer:
      'Warming up for 5–10 minutes before training increases blood flow, prepares your joints and muscles for load, and helps reduce injury risk during workouts.',
  },
  {
    id: 'faq-frequency',
    keywords: ['how often', 'how many days', 'days a week', 'workout frequency', 'kitne din'],
    answer:
      'Most people see steady progress training 3 to 5 days per week with rest or light recovery days in between so muscles can recover and adapt.',
  },
  {
    id: 'faq-consistency',
    keywords: ['consistency', 'consistent', 'stay motivated', 'discipline', 'routine'],
    answer:
      'Consistency matters more than occasional intense workouts. Picking a realistic time slot (like our 5–10 AM morning or 5–10 PM evening sessions) and tracking small weekly wins helps build a lasting habit.',
  },
  {
    id: 'faq-medical',
    keywords: ['injury', 'pain', 'doctor', 'medical', 'knee pain', 'back pain', 'diabetes', 'bp', 'pregnant'],
    answer:
      'For any medical condition, injury, or persistent pain, we recommend consulting a qualified healthcare professional before starting or modifying an exercise program.',
  },
];

