import { z } from 'zod';

export const ENQUIRY_USER_TYPES = ['Student', 'Customer', 'Other'] as const;
export const ENQUIRY_SOURCES = ['Website', 'Chatbot', 'Contact Form'] as const;
export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'In Progress',
  'Closed',
] as const;

export type EnquiryUserType = (typeof ENQUIRY_USER_TYPES)[number];
export type EnquirySource = (typeof ENQUIRY_SOURCES)[number];
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

/**
 * Strips HTML angle brackets, control characters, and excessive whitespace
 * before storing untrusted user-submitted text.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/;

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!phoneRegex.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export const createEnquirySchema = z.object({
  fullName: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Full name must be at least 2 characters.')
        .max(120, 'Full name must be 120 characters or fewer.'),
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(160, 'Email address is too long.'),
  phone: z
    .string()
    .transform(sanitizeText)
    .refine(isValidPhone, 'Please enter a valid phone number (7 to 15 digits).'),
  userType: z.enum(ENQUIRY_USER_TYPES, {
    message: 'Please select Student, Customer, or Other.',
  }),
  interest: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Please specify a service or course of interest.')
        .max(180, 'Service or course name is too long.'),
    ),
  subject: z
    .string()
    .transform(sanitizeText)
    .pipe(z.string().max(180, 'Subject must be 180 characters or fewer.'))
    .optional()
    .nullable(),
  message: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(10, 'Message must be at least 10 characters.')
        .max(2500, 'Message must be 2,500 characters or fewer.'),
    ),
  source: z.enum(ENQUIRY_SOURCES).default('Website'),
  chatSessionKey: z.string().trim().max(120).optional(),
});

export const updateEnquirySchema = z
  .object({
    fullName: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(2).max(120))
      .optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address.')
      .max(160)
      .optional(),
    phone: z
      .string()
      .transform(sanitizeText)
      .refine(isValidPhone, 'Please enter a valid phone number (7 to 15 digits).')
      .optional(),
    userType: z.enum(ENQUIRY_USER_TYPES).optional(),
    interest: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(2).max(180))
      .optional(),
    subject: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().max(180))
      .nullable()
      .optional(),
    message: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(10).max(2500))
      .optional(),
    source: z.enum(ENQUIRY_SOURCES).optional(),
    status: z.enum(ENQUIRY_STATUSES).optional(),
    notes: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().max(2000))
      .nullable()
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update.',
  });

export const enquiryQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  userType: z.enum(['All', ...ENQUIRY_USER_TYPES]).optional(),
  status: z.enum(['All', ...ENQUIRY_STATUSES]).optional(),
  source: z.enum(['All', ...ENQUIRY_SOURCES]).optional(),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'fullName', 'status'])
    .optional()
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const chatMessageSchema = z.object({
  sessionKey: z
    .string()
    .trim()
    .min(6)
    .max(120)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid session identifier.'),
  message: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(1, 'Please enter a message.')
        .max(600, 'Message must be 600 characters or fewer.'),
    ),
});
