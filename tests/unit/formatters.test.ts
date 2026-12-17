import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppUrl,
  formatCurrency,
  isPlaceholderValue,
  isValidEmail,
  isValidPhone,
} from '../../src/utils/formatters';

describe('formatters', () => {
  it('formats en-IN currency correctly with commas', () => {
    expect(formatCurrency(920)).toBe('₹920');
    expect(formatCurrency(2450)).toBe('₹2,450');
    expect(formatCurrency(125000)).toBe('₹1,25,000');
  });

  it('builds a clean WhatsApp URL and rejects placeholder phone numbers', () => {
    expect(buildWhatsAppUrl('TODO_CLIENT_WHATSAPP', 'Hello')).toBe('#contact');
    expect(isPlaceholderValue('TODO_CLIENT: 123')).toBe(true);
    expect(isPlaceholderValue('+91 98200 11223')).toBe(false);

    const url = buildWhatsAppUrl('+91 98200-11223', 'Hello Maison & Table 2');
    expect(url).toBe('https://wa.me/919820011223?text=Hello%20Maison%20%26%20Table%202');
  });

  it('validates phone numbers accurately', () => {
    expect(isValidPhone('+91 98200 11223')).toBe(true);
    expect(isValidPhone('9820011223')).toBe(true);
    expect(isValidPhone('12345')).toBe(false);
    expect(isValidPhone('not-a-phone')).toBe(false);
  });

  it('validates email addresses accurately', () => {
    expect(isValidEmail('guest@maison.in')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail('guest@domain')).toBe(false);
  });
});
