import {
  DEFAULT_MEMBERSHIP_PLANS,
  DEFAULT_CHATBOT_CONFIG,
  INITIAL_QUICK_REPLIES,
  GENERAL_FITNESS_FAQS,
} from '../data/chatbotKnowledge';
import { buildWhatsAppUrl } from './whatsapp';

/**
 * Normalize user input for reliable rule-based matching:
 * lowercase, strip punctuation, normalize common typos & Hinglish terms.
 */
export function normalizeQuery(input = '') {
  return String(input)
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TYPO_MAP = {
  laddies: 'ladies',
  ladis: 'ladies',
  leides: 'ladies',
  membeship: 'membership',
  memership: 'membership',
  mebership: 'membership',
  pric: 'price',
  prise: 'price',
  fess: 'fees',
  timming: 'timing',
  timmings: 'timings',
  locaton: 'location',
  addres: 'address',
  adres: 'address',
  wattsapp: 'whatsapp',
  watsapp: 'whatsapp',
  whatsap: 'whatsapp',
  instgram: 'instagram',
  insta: 'instagram',
  facilites: 'facilities',
  equipments: 'equipment',
  traning: 'training',
  trainner: 'trainer',
  kitna: 'price',
  kitne: 'price',
  kaha: 'location',
  kidhar: 'location',
  kab: 'timing',
  khula: 'timing',
};

function expandWithSynonyms(normalized) {
  const words = normalized.split(' ').filter(Boolean);
  const mapped = words.map((w) => TYPO_MAP[w] || w);
  return mapped.join(' ');
}

function scoreKeywords(text, weightedKeywords) {
  let score = 0;
  for (const [kw, weight] of weightedKeywords) {
    if (text.includes(kw)) {
      score += weight;
    }
  }
  return score;
}

function formatPlanLine(plan) {
  const bonusText = plan.bonus ? ` (+ ${plan.bonus})` : '';
  return `${plan.duration} – ${plan.price}${bonusText}`;
}

/**
 * Process a visitor message against live Admin-managed plans, site settings,
 * and chatbot knowledge base. Zero external AI APIs.
 */
export function generateChatbotResponse(rawInput, context = {}) {
  const siteSettings = context.siteSettings || {};
  const plans =
    Array.isArray(context.membershipPlans) && context.membershipPlans.length > 0
      ? context.membershipPlans.filter((p) => p.enabled !== false)
      : DEFAULT_MEMBERSHIP_PLANS;
  const botConfig = { ...DEFAULT_CHATBOT_CONFIG, ...(context.chatbotConfig || {}) };

  const whatsappNum = siteSettings.whatsappNumber || '919028468563';
  const phoneMain = siteSettings.phoneMain || '9028468563';
  const phoneAlt = siteSettings.phoneAlt || '8668891406';
  const address =
    siteSettings.locationName ||
    'Plot No 11, Gut No 142, near Ayappa Temple, Beedpass, Satara Deolai Parisar, Chhatrapati Sambhajinagar, Maharashtra 431009';
  const mapUrl = siteSettings.locationMapUrl || 'https://maps.app.goo.gl/DY5aPzJaSD6x7QKH9';
  const instagramUrl = siteSettings.instagramUrl || 'https://www.instagram.com/ttz_fitness_24/';
  const timingMorning = siteSettings.timingMorning || 'Morning: 5:00 – 10:00 AM';
  const timingEvening = siteSettings.timingEvening || 'Evening: 5:00 – 10:00 PM';

  const normalized = expandWithSynonyms(normalizeQuery(rawInput));

  if (!normalized) {
    return {
      intent: 'empty',
      text: 'Please type a question or choose one of the options below.',
      quickReplies: INITIAL_QUICK_REPLIES,
      actions: [],
    };
  }

  // 1. Check Admin-managed custom FAQs first (highest priority if matched)
  if (Array.isArray(botConfig.faqs) && botConfig.faqs.length > 0) {
    let bestFaq = null;
    let bestFaqScore = 0;
    for (const faq of botConfig.faqs) {
      if (faq.enabled === false) continue;
      const kws = Array.isArray(faq.keywords) && faq.keywords.length > 0
        ? faq.keywords
        : normalizeQuery(faq.question).split(' ').filter((w) => w.length > 3);
      let s = 0;
      for (const kw of kws) {
        const cleanKw = normalizeQuery(kw);
        if (cleanKw && normalized.includes(cleanKw)) s += cleanKw.includes(' ') ? 5 : 3;
      }
      if (s > bestFaqScore) {
        bestFaqScore = s;
        bestFaq = faq;
      }
    }
    if (bestFaq && bestFaqScore >= 3) {
      return {
        intent: 'custom_faq',
        text: bestFaq.answer,
        quickReplies: INITIAL_QUICK_REPLIES,
        actions: botConfig.whatsappHandoffEnabled
          ? [
              {
                type: 'whatsapp',
                label: 'Chat on WhatsApp',
                url: buildWhatsAppUrl(whatsappNum, botConfig.whatsappDefaultMessage),
              },
            ]
          : [],
      };
    }
  }

  // 2. Check specific plan duration match (e.g. "3 months", "6 month package", "12 months")
  for (const plan of plans) {
    const durNorm = normalizeQuery(plan.duration);
    const numMatch = durNorm.match(/\d+/);
    const num = numMatch ? numMatch[0] : null;
    const singular = durNorm.replace(/months/, 'month');
    const hasDuration =
      normalized.includes(durNorm) ||
      normalized.includes(singular) ||
      (num && (normalized.includes(`${num}m`) || normalized.includes(`${num} month`)));

    if (hasDuration) {
      const bonusNote = plan.bonus ? `\nOffer included: ${plan.bonus}` : '';
      const descNote = plan.description ? `\n${plan.description}` : '';
      return {
        intent: 'specific_plan',
        isMembershipInterest: true,
        text: `${plan.duration} Membership Plan:\n\nPrice: ${plan.price}${bonusNote}${descNote}\n\nIncludes all equipment access, group classes, nutrition guidance, and locker facility.`,
        quickReplies: plans.map((p) => `${p.duration} Plan`),
        actions: [
          ...(botConfig.whatsappHandoffEnabled
            ? [
                {
                  type: 'whatsapp',
                  label: `Enquire ${plan.duration} on WhatsApp`,
                  url: buildWhatsAppUrl(
                    whatsappNum,
                    `Hello TTZ Fitness!\n\nI am interested in your ${plan.duration} membership plan (${plan.price}${plan.bonus ? ` + ${plan.bonus}` : ''}).\n\nPlease share more details.`
                  ),
                },
              ]
            : []),
          { type: 'lead_trigger', label: 'Request Callback' },
        ],
      };
    }
  }

  // 3. Weighted category scoring
  const categories = [
    {
      id: 'greetings',
      score: scoreKeywords(normalized, [
        ['good morning', 6],
        ['good evening', 6],
        ['good afternoon', 6],
        ['namaste', 5],
        ['hello', 5],
        ['hey', 5],
        ['hi', 4],
      ]),
      // Only match greeting if query is short and doesn't ask a specific question
      adjust: (s) => (normalized.split(' ').length <= 4 ? s : s * 0.3),
    },
    {
      id: 'ladies_floor',
      score: scoreKeywords(normalized, [
        ['ladies fitness floor', 10],
        ['ladies floor', 9],
        ['womens floor', 9],
        ['ladies gym', 9],
        ['womens gym', 9],
        ['ladies', 6],
        ['women', 6],
        ['female', 6],
        ['girls', 5],
      ]),
    },
    {
      id: 'membership',
      score: scoreKeywords(normalized, [
        ['membership plans', 10],
        ['membership', 7],
        ['package', 6],
        ['packages', 6],
        ['price', 6],
        ['fees', 6],
        ['charges', 6],
        ['plan', 5],
        ['plans', 5],
        ['cost', 5],
        ['monthly', 5],
        ['fee', 5],
      ]),
    },
    {
      id: 'join_lead',
      score: scoreKeywords(normalized, [
        ['want to join', 10],
        ['join your gym', 10],
        ['book a visit', 9],
        ['free trial', 9],
        ['book trial', 9],
        ['join gym', 8],
        ['joining', 6],
        ['join', 5],
        ['register', 5],
        ['enroll', 5],
      ]),
    },
    {
      id: 'timings',
      score: scoreKeywords(normalized, [
        ['gym timings', 10],
        ['opening hours', 9],
        ['timings', 7],
        ['timing', 7],
        ['hours', 6],
        ['opening', 6],
        ['closing', 6],
        ['morning', 5],
        ['evening', 5],
        ['open', 4],
      ]),
    },
    {
      id: 'location',
      score: scoreKeywords(normalized, [
        ['where are you located', 10],
        ['get directions', 9],
        ['location', 7],
        ['address', 7],
        ['directions', 7],
        ['direction', 7],
        ['map', 6],
        ['reach', 5],
        ['nearby', 5],
        ['where', 4],
        ['satara', 5],
        ['deolai', 5],
        ['beed', 5],
        ['sambhajinagar', 4],
        ['aurangabad', 4],
      ]),
    },
    {
      id: 'contact',
      score: scoreKeywords(normalized, [
        ['phone number', 10],
        ['contact us', 9],
        ['mobile number', 9],
        ['contact', 6],
        ['phone', 6],
        ['mobile', 6],
        ['number', 5],
        ['call', 6],
        ['staff', 5],
      ]),
    },
    {
      id: 'whatsapp',
      score: scoreKeywords(normalized, [
        ['whatsapp', 10],
        ['talk to someone', 8],
        ['chat with', 6],
        ['message', 5],
        ['enquiry', 5],
      ]),
    },
    {
      id: 'instagram',
      score: scoreKeywords(normalized, [
        ['instagram', 10],
        ['social media', 8],
        ['ig', 4],
      ]),
    },
    {
      id: 'personal_training',
      score: scoreKeywords(normalized, [
        ['personal training', 10],
        ['personal trainer', 10],
        ['trainer', 6],
        ['coach', 5],
        ['coaching', 5],
      ]),
    },
    {
      id: 'facilities',
      score: scoreKeywords(normalized, [
        ['facilities', 9],
        ['facility', 8],
        ['equipment', 8],
        ['machines', 8],
        ['cardio', 7],
        ['weights', 7],
        ['weight training', 8],
        ['yoga', 6],
        ['zumba', 6],
        ['nutrition', 6],
      ]),
    },
    {
      id: 'unisex_gym',
      score: scoreKeywords(normalized, [
        ['unisex gym', 10],
        ['unisex', 8],
        ['men', 5],
        ['male', 5],
        ['boys', 5],
        ['gym', 2],
        ['workout', 2],
      ]),
    },
  ];

  let top = { id: null, score: 0 };
  for (const c of categories) {
    const finalScore = c.adjust ? c.adjust(c.score) : c.score;
    if (finalScore > top.score) {
      top = { id: c.id, score: finalScore };
    }
  }

  // Check General Fitness FAQs if category score is weak (< 4)
  if (top.score < 4) {
    let bestGeneral = null;
    let bestGenScore = 0;
    for (const faq of GENERAL_FITNESS_FAQS) {
      let s = 0;
      for (const kw of faq.keywords) {
        if (normalized.includes(kw)) s += kw.includes(' ') ? 6 : 4;
      }
      if (s > bestGenScore) {
        bestGenScore = s;
        bestGeneral = faq;
      }
    }
    if (bestGeneral && bestGenScore >= 4) {
      return {
        intent: 'fitness_faq',
        text: bestGeneral.answer,
        quickReplies: INITIAL_QUICK_REPLIES,
        actions: [],
      };
    }
  }

  if (top.score < 2) {
    return {
      intent: 'unknown',
      isUnknown: true,
      text: botConfig.unknownFallbackMessage,
      quickReplies: INITIAL_QUICK_REPLIES,
      actions: [
        ...(botConfig.whatsappHandoffEnabled
          ? [
              {
                type: 'whatsapp',
                label: 'Chat on WhatsApp',
                url: buildWhatsAppUrl(whatsappNum, botConfig.whatsappDefaultMessage),
              },
            ]
          : []),
        { type: 'tel', label: `Call +91 ${phoneMain}`, url: `tel:+91${phoneMain}` },
      ],
    };
  }

  switch (top.id) {
    case 'greetings':
      return {
        intent: 'greetings',
        text: 'Hey! Welcome to TTZ Fitness! 👋\n\nHow can I help you today?',
        quickReplies: INITIAL_QUICK_REPLIES,
        actions: [],
      };

    case 'membership': {
      const planLines = plans.map(formatPlanLine).join('\n');
      return {
        intent: 'membership',
        isMembershipInterest: true,
        text: `Our membership plans are:\n\n${planLines}\n\nWould you like help choosing a membership?`,
        quickReplies: plans.map((p) => `${p.duration} Plan`),
        actions: [
          { type: 'route', label: 'View Membership Plans', path: '/membership' },
          ...(botConfig.whatsappHandoffEnabled
            ? [
                {
                  type: 'whatsapp',
                  label: 'WhatsApp Enquiry',
                  url: buildWhatsAppUrl(
                    whatsappNum,
                    'Hello TTZ Fitness! I visited your website and would like to know more about your membership plans.'
                  ),
                },
              ]
            : []),
          { type: 'lead_trigger', label: 'Request Callback' },
        ],
      };
    }

    case 'join_lead':
      return {
        intent: 'join_lead',
        isMembershipInterest: true,
        triggerLeadPrompt: true,
        text: 'We would love to welcome you to TTZ Fitness!\n\nWould you like our team to contact you about membership or a visit?',
        quickReplies: ['Yes, contact me', 'Membership Plans', 'Gym Timings'],
        actions: botConfig.whatsappHandoffEnabled
          ? [
              {
                type: 'whatsapp',
                label: 'Chat on WhatsApp',
                url: buildWhatsAppUrl(
                  whatsappNum,
                  'Hello TTZ Fitness! I would like to join the gym / book a visit. Please share details.'
                ),
              },
            ]
          : [],
      };

    case 'ladies_floor':
      return {
        intent: 'ladies_floor',
        text: botConfig.ladiesFloorInfo,
        quickReplies: ['Membership Plans', 'Gym Timings', 'Location', 'Contact Us'],
        actions: [
          { type: 'route', label: "Ladies' Floor Details", path: '/ladies-fitness-floor' },
          ...(botConfig.whatsappHandoffEnabled
            ? [
                {
                  type: 'whatsapp',
                  label: 'Enquire on WhatsApp',
                  url: buildWhatsAppUrl(
                    whatsappNum,
                    "Hello TTZ Fitness! I'd like to know more about the Dedicated Ladies' Fitness Floor."
                  ),
                },
              ]
            : []),
        ],
      };

    case 'unisex_gym':
      return {
        intent: 'unisex_gym',
        text: botConfig.unisexGymInfo,
        quickReplies: ['Membership Plans', "Ladies' Fitness Floor", 'Facilities', 'Gym Timings'],
        actions: [],
      };

    case 'timings':
      return {
        intent: 'timings',
        text: `Our gym timings:\n\n${timingMorning}\n${timingEvening}\n\nWe operate daily.`,
        quickReplies: ['Membership Plans', 'Location', 'Contact Us'],
        actions: [],
      };

    case 'location':
      return {
        intent: 'location',
        text: `TTZ Fitness – The Transformation Zone is located at:\n\n${address}`,
        quickReplies: ['Get Directions', 'Call Us', 'WhatsApp Us'],
        actions: [
          { type: 'link', label: 'Get Directions (Google Maps)', url: mapUrl },
          { type: 'tel', label: `Call +91 ${phoneMain}`, url: `tel:+91${phoneMain}` },
        ],
      };

    case 'contact':
      return {
        intent: 'contact',
        text: `You can reach the TTZ Fitness team directly:\n\nPrimary: +91 ${phoneMain}\nAlternate: +91 ${phoneAlt}`,
        quickReplies: ['WhatsApp Us', 'Location', 'Membership Plans'],
        actions: [
          { type: 'tel', label: `Call +91 ${phoneMain}`, url: `tel:+91${phoneMain}` },
          { type: 'tel', label: `Call +91 ${phoneAlt}`, url: `tel:+91${phoneAlt}` },
          ...(botConfig.whatsappHandoffEnabled
            ? [
                {
                  type: 'whatsapp',
                  label: 'Chat on WhatsApp',
                  url: buildWhatsAppUrl(whatsappNum, botConfig.whatsappDefaultMessage),
                },
              ]
            : []),
        ],
      };

    case 'whatsapp':
      return {
        intent: 'whatsapp',
        text: 'You can chat directly with our TTZ Fitness front-desk team on WhatsApp using the button below.',
        quickReplies: ['Membership Plans', 'Gym Timings', 'Location'],
        actions: [
          {
            type: 'whatsapp',
            label: 'Open WhatsApp Chat',
            url: buildWhatsAppUrl(whatsappNum, botConfig.whatsappDefaultMessage),
          },
        ],
      };

    case 'instagram':
      return {
        intent: 'instagram',
        text: 'Follow TTZ Fitness on Instagram (@ttz_fitness_24) for updates and community highlights.',
        quickReplies: ['Membership Plans', 'Location', 'Contact Us'],
        actions: [{ type: 'link', label: 'Open @ttz_fitness_24', url: instagramUrl }],
      };

    case 'personal_training':
      return {
        intent: 'personal_training',
        text: botConfig.personalTrainingInfo,
        quickReplies: ['Membership Plans', 'Facilities', 'Contact Us'],
        actions: [
          ...(botConfig.whatsappHandoffEnabled
            ? [
                {
                  type: 'whatsapp',
                  label: 'Enquire on WhatsApp',
                  url: buildWhatsAppUrl(
                    whatsappNum,
                    'Hello TTZ Fitness! I would like to enquire about personal training.'
                  ),
                },
              ]
            : []),
          { type: 'tel', label: `Call +91 ${phoneMain}`, url: `tel:+91${phoneMain}` },
        ],
      };

    case 'facilities':
      return {
        intent: 'facilities',
        text: botConfig.facilitiesInfo,
        quickReplies: ['Membership Plans', "Ladies' Fitness Floor", 'Gym Timings'],
        actions: botConfig.whatsappHandoffEnabled
          ? [
              {
                type: 'whatsapp',
                label: 'Ask on WhatsApp',
                url: buildWhatsAppUrl(
                  whatsappNum,
                  'Hello TTZ Fitness! I would like to know more about your gym facilities and equipment.'
                ),
              },
            ]
          : [],
      };

    default:
      return {
        intent: 'unknown',
        isUnknown: true,
        text: botConfig.unknownFallbackMessage,
        quickReplies: INITIAL_QUICK_REPLIES,
        actions: [
          {
            type: 'whatsapp',
            label: 'Chat on WhatsApp',
            url: buildWhatsAppUrl(whatsappNum, botConfig.whatsappDefaultMessage),
          },
          { type: 'tel', label: `Call +91 ${phoneMain}`, url: `tel:+91${phoneMain}` },
        ],
      };
  }
}

