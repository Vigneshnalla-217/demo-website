import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';
import { contactSchema, escapeHtml, sanitizeControlChars } from '../shared/schemas.js';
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
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid contact enquiry.',
      });
      return;
    }

    const data = parsed.data;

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
        message: 'Please review your message and try submitting again.',
      });
      return;
    }

    const clientIp = getClientIp(req);
    const rate = await checkRateLimit(clientIp, 'contact');
    if (!rate.allowed) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message:
          'Too many enquiries sent. Please wait a few minutes or message us on WhatsApp.',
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
          'Online contact delivery is not configured yet. Please reach us via WhatsApp or email directly.',
      });
      return;
    }

    const cleanName = sanitizeControlChars(data.name);
    const cleanEmail = sanitizeControlChars(data.email);
    const cleanPhone = sanitizeControlChars(data.phone);
    const cleanMessage = sanitizeControlChars(data.message, true);
    const referenceNumber = await generateReferenceNumber('ENQ');

    const resend = new Resend(resendKey);

    const restaurantHtml = `
      <div style="font-family: Georgia, serif; color: #171717; max-width: 600px; margin: 0 auto; padding: 24px; background: #F6F1E8;">
        <p style="font-family: sans-serif; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #806230; margin: 0 0 8px;">New Hospitality Enquiry</p>
        <h1 style="font-size: 24px; font-weight: 600; margin: 0 0 20px;">Reference: ${escapeHtml(referenceNumber)}</h1>
        <table style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 14px; background: #FFFFFF; border: 1px solid #E5D9C8;">
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Name</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanName)}</td></tr>
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Email</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanEmail)}</td></tr>
          <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8; font-weight: 600;">Phone</td><td style="padding: 10px 14px; border-bottom: 1px solid #E5D9C8;">${escapeHtml(cleanPhone)}</td></tr>
          <tr><td style="padding: 10px 14px; font-weight: 600;">Message</td><td style="padding: 10px 14px;">${escapeHtml(cleanMessage).replace(/\n/g, '<br/>')}</td></tr>
        </table>
      </div>
    `;

    await resend.emails.send({
      from: mailFrom,
      to: mailTo,
      replyTo: cleanEmail,
      subject: `[${referenceNumber}] Website Enquiry from ${cleanName}`,
      html: restaurantHtml,
    });

    res.status(200).json({
      ok: true,
      referenceNumber,
    });
  } catch (err) {
    console.error('Contact handler error:', err);
    res.status(500).json({
      ok: false,
      code: 'DELIVERY_FAILED',
      message:
        'Unable to send your enquiry right now. Please try again or reach us via WhatsApp.',
    });
  }
}
