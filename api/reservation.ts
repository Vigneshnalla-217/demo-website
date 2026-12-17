import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';
import {
  escapeHtml,
  reservationSchema,
  sanitizeControlChars,
} from '../shared/schemas.js';
import {
  checkRateLimit,
  generateReferenceNumber,
  getClientIp,
  isBotFillTime,
  verifyTurnstileToken,
} from './_lib/security.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      ok: false,
      code: 'METHOD_NOT_ALLOWED',
      message: 'Method not allowed.',
    });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const parsed = reservationSchema.safeParse(body);

    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid reservation request.',
      });
      return;
    }

    const data = parsed.data;

    // Honeypot & minimum fill time spam traps
    if (data.honeypot && data.honeypot.length > 0) {
      res.status(400).json({
        ok: false,
        code: 'SPAM_REJECTED',
        message: 'Unable to process request.',
      });
      return;
    }

    if (isBotFillTime(data.formStartedAt)) {
      res.status(400).json({
        ok: false,
        code: 'FAST_SUBMIT_REJECTED',
        message: 'Please review your reservation details and try submitting again.',
      });
      return;
    }

    const clientIp = getClientIp(req);
    const rate = await checkRateLimit(clientIp, 'reservation');
    if (!rate.allowed) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message:
          'Too many reservation requests received. Please wait a few minutes or contact us via WhatsApp.',
      });
      return;
    }

    const turnstileOk = await verifyTurnstileToken(data.turnstileToken, clientIp);
    if (!turnstileOk) {
      res.status(400).json({
        ok: false,
        code: 'TURNSTILE_FAILED',
        message: 'Security verification failed. Please retry.',
      });
      return;
    }

    const resendKey = process.env.RESEND_API_KEY;
    const mailFrom = process.env.MAIL_FROM;
    const mailTo = process.env.MAIL_TO;

    if (!resendKey || !mailFrom || !mailTo) {
      res.status(503).json({
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        message:
          'Online reservation delivery is not configured yet. Please send your request via WhatsApp or phone.',
      });
      return;
    }

    const cleanName = sanitizeControlChars(data.name);
    const cleanPhone = sanitizeControlChars(data.phone);
    const cleanEmail = sanitizeControlChars(data.email);
    const cleanDate = sanitizeControlChars(data.date);
    const cleanTime = sanitizeControlChars(data.time);
    const cleanRequests = sanitizeControlChars(data.specialRequests ?? '', true);
    const referenceNumber = await generateReferenceNumber('MAI');

    const resend = new Resend(resendKey);

    const restaurantHtml = `
      <div style="font-family: Georgia, serif; color: #171717; max-width: 600px; margin: 0 auto; padding: 24px; background: #F6F1E8;">
        <p style="font-family: sans-serif; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #806230; margin: 0 0 8px;">New Table Reservation Request</p>
        <h1 style="font-size: 26px; font-weight: 600; margin: 0 0 20px;">Reference: ${escapeHtml(referenceNumber)}</h1>
        <table style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 14px; background: #FFFFFF; border: 1px solid #E5D9C8;">
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Guest Name</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanName)}</td></tr>
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Phone / WhatsApp</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanPhone)}</td></tr>
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Email</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanEmail)}</td></tr>
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Date</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanDate)}</td></tr>
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Seating Time</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanTime)}</td></tr>
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Party Size</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${data.guests} ${data.guests === 1 ? 'Guest' : 'Guests'}</td></tr>
          <tr><td style="padding: 10px 14px; font-weight: 600;">Special Requests</td><td style="padding: 10px 14px;">${cleanRequests ? escapeHtml(cleanRequests).replace(/\n/g, '<br/>') : 'None'}</td></tr>
        </table>
      </div>
    `;

    const guestHtml = `
      <div style="font-family: Georgia, serif; color: #171717; max-width: 600px; margin: 0 auto; padding: 24px; background: #F6F1E8;">
        <p style="font-family: sans-serif; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #806230; margin: 0 0 8px;">Maison Restaurant</p>
        <h1 style="font-size: 26px; font-weight: 600; margin: 0 0 12px;">Reservation Request Received</h1>
        <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
          Dear ${escapeHtml(cleanName)}, thank you for requesting a table with us. Your request (<strong>${escapeHtml(referenceNumber)}</strong>) has been received by our hospitality desk and is <strong>pending confirmation</strong>—it is not yet confirmed until our team replies directly.
        </p>
        <div style="font-family: sans-serif; font-size: 14px; background: #FFFFFF; border: 1px solid #E5D9C8; padding: 16px;">
          <p style="margin: 0 0 6px;"><strong>Date:</strong> ${escapeHtml(cleanDate)}</p>
          <p style="margin: 0 0 6px;"><strong>Time:</strong> ${escapeHtml(cleanTime)}</p>
          <p style="margin: 0;"><strong>Party Size:</strong> ${data.guests} ${data.guests === 1 ? 'Guest' : 'Guests'}</p>
        </div>
      </div>
    `;

    await Promise.all([
      resend.emails.send({
        from: mailFrom,
        to: mailTo,
        replyTo: cleanEmail,
        subject: `[${referenceNumber}] Table Request: ${cleanName} (${cleanDate} · ${cleanTime})`,
        html: restaurantHtml,
      }),
      resend.emails.send({
        from: mailFrom,
        to: cleanEmail,
        subject: `Reservation Request Received [${referenceNumber}] — Maison Restaurant`,
        html: guestHtml,
      }),
    ]);

    res.status(200).json({
      ok: true,
      referenceNumber,
    });
  } catch (err) {
    console.error('Reservation handler error:', err);
    res.status(500).json({
      ok: false,
      code: 'DELIVERY_FAILED',
      message:
        'Unable to deliver your reservation request right now. Please try again or use WhatsApp.',
    });
  }
}
