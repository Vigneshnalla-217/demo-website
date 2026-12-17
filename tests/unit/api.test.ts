import type { VercelRequest, VercelResponse } from '@vercel/node';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetMemoryRateLimiterForTests } from '../../api/_lib/security';
import contactHandler from '../../api/contact';
import reservationHandler from '../../api/reservation';

const sendMock = vi.fn().mockResolvedValue({ data: { id: 'email_123' }, error: null });

vi.mock('resend', () => {
  return {
    Resend: class MockResend {
      emails = { send: sendMock };
    },
  };
});

function createMockRes() {
  let statusCode = 200;
  let jsonBody: unknown = null;
  const headers: Record<string, string> = {};

  const res = {
    setHeader(name: string, value: string) {
      headers[name] = value;
      return this;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      jsonBody = body;
      return this;
    },
  };

  return {
    res: res as unknown as VercelResponse,
    getStatus: () => statusCode,
    getBody: () => jsonBody as Record<string, unknown>,
    getHeaders: () => headers,
  };
}

function createMockReq(
  method: string,
  body: unknown,
  ip = '203.0.113.10'
): VercelRequest {
  return {
    method,
    body,
    headers: { 'x-forwarded-for': ip },
  } as unknown as VercelRequest;
}

describe('serverless API handlers', () => {
  beforeEach(() => {
    resetMemoryRateLimiterForTests();
    sendMock.mockClear();
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.MAIL_FROM = 'Maison <bookings@maison.test>';
    process.env.MAIL_TO = 'desk@maison.test';
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });

  it('rejects non-POST methods with 405', async () => {
    const mock = createMockRes();
    await reservationHandler(createMockReq('GET', {}), mock.res);
    expect(mock.getStatus()).toBe(405);
    expect(mock.getBody().code).toBe('METHOD_NOT_ALLOWED');
  });

  it('validates invalid reservation payloads with 400', async () => {
    const mock = createMockRes();
    await reservationHandler(
      createMockReq('POST', { name: 'A', email: 'bad' }),
      mock.res
    );
    expect(mock.getStatus()).toBe(400);
    expect(mock.getBody().code).toBe('VALIDATION_ERROR');
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('rejects honeypot spam submissions', async () => {
    const mock = createMockRes();
    await reservationHandler(
      createMockReq('POST', {
        name: 'Aarav Kapoor',
        phone: '+91 98200 11223',
        email: 'aarav@example.com',
        date: '2026-07-10',
        time: '8:00 PM (Prime Evening)',
        guests: 2,
        privacyConsent: true,
        honeypot: 'http://spam.link',
        formStartedAt: Date.now() - 5000,
      }),
      mock.res
    );
    expect(mock.getStatus()).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('sends restaurant + guest emails on valid reservation request', async () => {
    const mock = createMockRes();
    await reservationHandler(
      createMockReq('POST', {
        name: 'Aarav Kapoor',
        phone: '+91 98200 11223',
        email: 'aarav@domain.in',
        date: '2026-07-10',
        time: '8:00 PM (Prime Evening)',
        guests: 2,
        specialRequests: 'Window table\nNo nuts please',
        privacyConsent: true,
        honeypot: '',
        formStartedAt: Date.now() - 5000,
      }),
      mock.res
    );

    expect(mock.getStatus()).toBe(200);
    expect(mock.getBody().ok).toBe(true);
    expect(String(mock.getBody().referenceNumber)).toMatch(/^MAI-\d{4}-\d{4}$/);
    expect(sendMock).toHaveBeenCalledTimes(2);
  });

  it('sends contact enquiry and enforces per-IP rate limit', async () => {
    const validContact = {
      name: 'Meera Nair',
      email: 'meera@domain.in',
      phone: '+91 98200 11223',
      message: 'Enquiring about private dining room options for 14 guests.',
      privacyConsent: true,
      honeypot: '',
      formStartedAt: Date.now() - 5000,
    };

    for (let i = 0; i < 5; i++) {
      const mock = createMockRes();
      await contactHandler(
        createMockReq('POST', validContact, '198.51.100.77'),
        mock.res
      );
      expect(mock.getStatus()).toBe(200);
    }

    const rateLimited = createMockRes();
    await contactHandler(
      createMockReq('POST', validContact, '198.51.100.77'),
      rateLimited.res
    );
    expect(rateLimited.getStatus()).toBe(429);
    expect(rateLimited.getBody().code).toBe('RATE_LIMITED');
  });
});
