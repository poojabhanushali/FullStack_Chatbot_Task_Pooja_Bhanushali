import { COMPANY_INFO } from '../data/droneTvContent.ts';

export interface QuickReply {
  id: string;
  label: string;
  prompt: string;
}

export interface ChatbotResponse {
  intent: string;
  reply: string;
  suggestEnquiry: boolean;
  defaultUserType?: 'Student' | 'Customer' | 'Other';
  defaultInterest?: string;
  quickReplies: QuickReply[];
}

export const INITIAL_QUICK_REPLIES: QuickReply[] = [
  {
    id: 'services',
    label: 'What services does DroneTV provide?',
    prompt: 'What services does DroneTV provide?',
  },
  {
    id: 'courses',
    label: 'What courses or training are available?',
    prompt: 'What courses or training are available?',
  },
  {
    id: 'contact',
    label: 'How can I contact DroneTV?',
    prompt: 'How can I contact DroneTV?',
  },
  {
    id: 'register',
    label: 'How can I register?',
    prompt: 'How can I register?',
  },
  {
    id: 'service_interest',
    label: 'I am interested in a service.',
    prompt: 'I am interested in a service.',
  },
  {
    id: 'student',
    label: 'I am a student.',
    prompt: 'I am a student.',
  },
  {
    id: 'speak',
    label: 'I want to speak with someone.',
    prompt: 'I want to speak with someone.',
  },
];

interface IntentRule {
  intent: string;
  exactPrompts: string[];
  keywords: string[];
  reply: string;
  suggestEnquiry: boolean;
  defaultUserType?: 'Student' | 'Customer' | 'Other';
  defaultInterest?: string;
  followUpReplies: QuickReply[];
}

const INTENT_RULES: IntentRule[] = [
  {
    intent: 'services',
    exactPrompts: ['what services does dronetv provide'],
    keywords: [
      'services',
      'service',
      'provide',
      'offering',
      'offerings',
      'offer',
      'marketplace',
      'directory',
      'gis',
      'mapping',
      'lidar',
      'photogrammetry',
      'media',
      'agriculture',
      'agri',
      'spraying',
      'b2b',
      'what do you do',
    ],
    reply:
      'DroneTV serves as an ecosystem platform for Drones, GIS, AI, and Robotics in India. Key areas include:\n\n1. GIS & Aerial Mapping Connections — discovering photogrammetry, LiDAR, remote sensing, and land survey providers.\n2. Agricultural Drone Solutions — connecting with precision crop monitoring and spraying providers.\n3. B2B Marketplace & Directory — bridging buyers, manufacturers, startups, RPTOs, and service providers.\n4. Media Channel & Industry Insights — interviews, digital publications, news, and event coverage.\n\nWould you like to submit a service enquiry or explore training pathways?',
    suggestEnquiry: false,
    followUpReplies: [
      {
        id: 'service_interest',
        label: 'I am interested in a service.',
        prompt: 'I am interested in a service.',
      },
      {
        id: 'courses',
        label: 'What courses or training are available?',
        prompt: 'What courses or training are available?',
      },
      {
        id: 'contact',
        label: 'How can I contact DroneTV?',
        prompt: 'How can I contact DroneTV?',
      },
    ],
  },
  {
    intent: 'courses',
    exactPrompts: ['what courses or training are available'],
    keywords: [
      'courses',
      'course',
      'training',
      'workshops',
      'workshop',
      'rpc',
      'dgca',
      'pilot',
      'learn',
      'classes',
      'class',
      'program',
      'programme',
      'fpv',
      'repair',
      'maintenance',
      'pix4d',
      'qgis',
      'certification',
      'fee',
      'fees',
      'duration',
      'schedule',
      'syllabus',
      'curriculum',
      'batch',
    ],
    reply:
      'DroneTV highlights pathways and workshops across four main training tracks:\n\n1. DGCA Remote Pilot Certificate (RPC) Pathways — commercial operation fundamentals and connections to partner institutes.\n2. GIS & Aerial Mapping Workshops — photogrammetry, LiDAR, Pix4D, and QGIS concepts.\n3. Agriculture Drone Operator Training — precision spraying, crop monitoring, and NDVI workflows.\n4. Drone Maintenance, Repair & FPV Building — assembly, soldering, tuning, and FPV fundamentals.\n\nSpecific fees, schedules, durations, and certifications are confirmed directly by the coordinating team when you submit an enquiry.',
    suggestEnquiry: false,
    followUpReplies: [
      {
        id: 'student',
        label: 'I am a student.',
        prompt: 'I am a student.',
      },
      {
        id: 'register',
        label: 'How can I register?',
        prompt: 'How can I register?',
      },
      {
        id: 'speak',
        label: 'I want to speak with someone.',
        prompt: 'I want to speak with someone.',
      },
    ],
  },
  {
    intent: 'contact',
    exactPrompts: ['how can i contact dronetv'],
    keywords: [
      'contact',
      'email',
      'phone',
      'call',
      'number',
      'address',
      'location',
      'office',
      'hyderabad',
      'reach',
      'support',
      'bd@dronetv.in',
    ],
    reply: `You can reach the DroneTV team directly using the verified contact details below:\n\n• Email: ${COMPANY_INFO.email}\n• Phone: ${COMPANY_INFO.phone}\n• Address: ${COMPANY_INFO.address}\n• Website: ${COMPANY_INFO.website}\n\nYou can also send a structured enquiry right here in this chat so the team can follow up with you.`,
    suggestEnquiry: false,
    followUpReplies: [
      {
        id: 'speak',
        label: 'I want to speak with someone.',
        prompt: 'I want to speak with someone.',
      },
      {
        id: 'register',
        label: 'How can I register?',
        prompt: 'How can I register?',
      },
    ],
  },
  {
    intent: 'register',
    exactPrompts: ['how can i register'],
    keywords: [
      'register',
      'registration',
      'enroll',
      'enrol',
      'sign up',
      'signup',
      'join',
      'apply',
      'list my business',
      'listing',
      'admission',
      'book',
    ],
    reply:
      'Registration starts by submitting your interest so the DroneTV team can share the right cohort details, partner institute options, or B2B listing onboarding steps:\n\n1. Choose whether you are a Student, Customer, or Other.\n2. Select the service, listing category, or training track you are interested in.\n3. Submit your contact details and brief message.\n\nWould you like to open the enquiry form inside this assistant now?',
    suggestEnquiry: true,
    defaultUserType: 'Customer',
    defaultInterest: 'B2B Marketplace & Directory Listing',
    followUpReplies: [
      {
        id: 'student',
        label: 'I am a student.',
        prompt: 'I am a student.',
      },
      {
        id: 'service_interest',
        label: 'I am interested in a service.',
        prompt: 'I am interested in a service.',
      },
    ],
  },
  {
    intent: 'service_interest',
    exactPrompts: ['i am interested in a service'],
    keywords: [
      'interested in a service',
      'need a service',
      'hire',
      'vendor',
      'provider',
      'project',
      'business enquiry',
      'partnership',
      'quote',
      'pricing',
      'price',
      'cost',
      'enterprise',
      'company',
    ],
    reply:
      'We would be glad to help connect you with the right DroneTV team or ecosystem partners. Please fill out the short enquiry form below with your contact information, the service area you need, and a quick overview of your requirement. Once saved, you will receive a reference code for tracking.',
    suggestEnquiry: true,
    defaultUserType: 'Customer',
    defaultInterest: 'GIS & Aerial Mapping Connections',
    followUpReplies: [
      {
        id: 'services',
        label: 'What services does DroneTV provide?',
        prompt: 'What services does DroneTV provide?',
      },
      {
        id: 'contact',
        label: 'How can I contact DroneTV?',
        prompt: 'How can I contact DroneTV?',
      },
    ],
  },
  {
    intent: 'student',
    exactPrompts: ['i am a student'],
    keywords: [
      'i am a student',
      'college fresher',
      'student',
      'college',
      'university',
      'internship',
      'career',
      'fresher',
      'beginner',
      'study',
    ],
    reply:
      'Welcome! Students commonly reach out to DroneTV to explore RPC pilot training pathways, GIS and aerial mapping workshops, agricultural drone operations, or drone maintenance and FPV hardware sessions.\n\nShare your details in the enquiry form below and mark yourself as a Student so our coordinators can send relevant guidance.',
    suggestEnquiry: true,
    defaultUserType: 'Student',
    defaultInterest: 'DGCA Remote Pilot Certificate (RPC) Pathways',
    followUpReplies: [
      {
        id: 'courses',
        label: 'What courses or training are available?',
        prompt: 'What courses or training are available?',
      },
      {
        id: 'contact',
        label: 'How can I contact DroneTV?',
        prompt: 'How can I contact DroneTV?',
      },
    ],
  },
  {
    intent: 'speak',
    exactPrompts: ['i want to speak with someone'],
    keywords: [
      'speak',
      'talk',
      'human',
      'agent',
      'representative',
      'person',
      'team',
      'callback',
      'call back',
      'consultant',
      'advisor',
      'connect me',
      'help me',
    ],
    reply: `Certainly. You can request a follow-up from the DroneTV team by submitting your name, email, phone number, and message in the form below. For direct outreach, you can also call ${COMPANY_INFO.phone} or email ${COMPANY_INFO.email}.`,
    suggestEnquiry: true,
    defaultUserType: 'Other',
    defaultInterest: 'General Partnership / Business Enquiry',
    followUpReplies: [
      {
        id: 'contact',
        label: 'How can I contact DroneTV?',
        prompt: 'How can I contact DroneTV?',
      },
      {
        id: 'services',
        label: 'What services does DroneTV provide?',
        prompt: 'What services does DroneTV provide?',
      },
    ],
  },
  {
    intent: 'greeting',
    exactPrompts: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'namaste'],
    keywords: ['hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'namaste'],
    reply:
      'Hello! Welcome to the DroneTV Support Assistant. This is a guided, rule-based helper for common questions about DroneTV services, training pathways, registration, and contact details. Select one of the quick options below or type your question.',
    suggestEnquiry: false,
    followUpReplies: INITIAL_QUICK_REPLIES.slice(0, 5),
  },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(normalized: string, keyword: string): boolean {
  if (keyword.includes('@')) {
    return normalized.includes(keyword);
  }
  const re = new RegExp(`\\b${escapeRegExp(keyword)}\\b`, 'i');
  return re.test(normalized);
}

export function matchChatbotReply(rawMessage: string): ChatbotResponse {
  const normalized = rawMessage
    .toLowerCase()
    .replace(/[^\w\s@.]/g, ' ')
    .replace(/\.+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Exact match check first
  for (const rule of INTENT_RULES) {
    if (rule.exactPrompts.includes(normalized)) {
      return {
        intent: rule.intent,
        reply: rule.reply,
        suggestEnquiry: rule.suggestEnquiry,
        defaultUserType: rule.defaultUserType,
        defaultInterest: rule.defaultInterest,
        quickReplies: rule.followUpReplies,
      };
    }
  }

  // Word-boundary keyword scoring across predefined rules (avoids double-counting substrings)
  let bestRule: IntentRule | null = null;
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    if (rule.intent === 'greeting') continue;
    let score = 0;
    for (const kw of rule.keywords) {
      if (matchesKeyword(normalized, kw)) {
        score += kw.includes(' ') ? 3 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore > 0) {
    return {
      intent: bestRule.intent,
      reply: bestRule.reply,
      suggestEnquiry: bestRule.suggestEnquiry,
      defaultUserType: bestRule.defaultUserType,
      defaultInterest: bestRule.defaultInterest,
      quickReplies: bestRule.followUpReplies,
    };
  }

  // Graceful fallback for unknown / unmatched questions
  return {
    intent: 'fallback',
    reply:
      "I couldn't find an exact predefined answer for that question. This assistant uses curated rules rather than open-ended AI so information stays accurate. Try choosing one of the topics below, or submit an enquiry so a DroneTV coordinator can respond directly.",
    suggestEnquiry: true,
    defaultUserType: 'Other',
    defaultInterest: 'Other',
    quickReplies: INITIAL_QUICK_REPLIES,
  };
}
