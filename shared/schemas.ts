import { z } from 'zod';

/**
 * Strip ASCII control characters (CR, LF, TAB, NUL, etc.) to prevent
 * email header injection and normalize whitespace.
 */
export function sanitizeControlChars(input: string, preserveNewlines = false): string {
  const normalized = preserveNewlines ? input.replace(/\r\n?/g, '\n') : input;
  let cleaned = '';

  for (const ch of normalized) {
    const code = ch.charCodeAt(0);
    if (preserveNewlines && code === 10) {
      cleaned += ch;
    } else if (code >= 32 && code !== 127) {
      cleaned += ch;
    } else if (!preserveNewlines) {
      cleaned += ' ';
    }
  }

  return preserveNewlines ? cleaned.trim() : cleaned.replace(/\s+/g, ' ').trim();
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const phoneRegex = /^[+\d][\d\s()-]{8,18}$/;

export const reservationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Enter a valid 10–15 digit phone or WhatsApp number.')
    .max(22, 'Phone number is too long.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email address is too long.'),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a valid reservation date.'),
  time: z
    .string()
    .trim()
    .min(3, 'Select a preferred seating time.')
    .max(40, 'Invalid seating time.'),
  guests: z
    .number()
    .int('Guests must be a whole number.')
    .min(1, 'Minimum 1 guest.')
    .max(20, 'For larger parties, please contact our concierge desk directly.'),
  specialRequests: z
    .string()
    .trim()
    .max(600, 'Special requests must be 600 characters or fewer.')
    .optional()
    .default(''),
  privacyConsent: z.literal(true, {
    error: 'Please accept the privacy notice before submitting.',
  }),
  honeypot: z.string().max(0).optional().default(''),
  formStartedAt: z.number().int().positive(),
  turnstileToken: z.string().max(2048).optional(),
});

export type ReservationPayload = z.infer<typeof reservationSchema>;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email address is too long.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Enter a valid 10–15 digit phone number.')
    .max(22, 'Phone number is too long.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please write a short message (at least 10 characters).')
    .max(1500, 'Message must be 1,500 characters or fewer.'),
  privacyConsent: z.literal(true, {
    error: 'Please accept the privacy notice before submitting.',
  }),
  honeypot: z.string().max(0).optional().default(''),
  formStartedAt: z.number().int().positive(),
  turnstileToken: z.string().max(2048).optional(),
});

export type ContactPayload = z.infer<typeof contactSchema>;
