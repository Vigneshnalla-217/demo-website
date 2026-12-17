import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Facebook,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { contactSchema } from '../../shared/schemas';
import { useRestaurant } from '../context/RestaurantContext';
import { buildWhatsAppUrl, isPlaceholderValue } from '../utils/formatters';
import { formatOpeningHoursGroups } from '../utils/hours';
import { TurnstileWidget } from './TurnstileWidget';

interface ContactFormState {
  name: string;
  email: string;
  phone: string;
  message: string;
  privacyConsent: boolean;
  honeypot: string;
}

type ContactErrorField = 'name' | 'email' | 'phone' | 'message' | 'privacyConsent';
type ContactErrors = Partial<Record<ContactErrorField, string>>;

interface SubmittedEnquiry {
  referenceNumber: string;
  subject: string;
  body: string;
}

export function Contact() {
  const { config, openLegalPage } = useRestaurant();
  const hoursGroups = formatOpeningHoursGroups(config.openingHoursSchedule);

  const [form, setForm] = useState<ContactFormState>({
    name: '',
    email: '',
    phone: '',
    message: '',
    privacyConsent: false,
    honeypot: '',
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<SubmittedEnquiry | null>(null);
  const [copied, setCopied] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');

  const formStartedAtRef = useRef<number>(0);
  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const buildDraftMessage = useCallback(() => {
    const subject = `Website Enquiry from ${form.name.trim() || 'Guest'} — ${config.brand.name}`;
    const body = [
      `Hello ${config.brand.name},`,
      '',
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Phone: ${form.phone.trim()}`,
      '',
      'Message:',
      form.message.trim(),
    ].join('\n');
    return { subject, body };
  }, [config.brand.name, form]);

  const focusFirstError = (validationErrors: ContactErrors) => {
    const order: [ContactErrorField, React.RefObject<HTMLElement | null>][] = [
      ['name', nameRef],
      ['phone', phoneRef],
      ['email', emailRef],
      ['message', messageRef],
      ['privacyConsent', consentRef],
    ];
    for (const [field, ref] of order) {
      if (validationErrors[field]) {
        ref.current?.focus();
        break;
      }
    }
  };

  const submitEnquiry = async () => {
    const nextErrors: ContactErrors = {};
    const parsed = contactSchema.safeParse({
      name: form.name,
      email: form.email,
      phone: form.phone,
      message: form.message,
      privacyConsent: form.privacyConsent,
      honeypot: form.honeypot,
      formStartedAt: formStartedAtRef.current,
      turnstileToken: turnstileToken || undefined,
    });

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as ContactErrorField | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
    }

    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length > 0 || !parsed.success) {
      focusFirstError(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json().catch(() => null)) as
        { ok: true; referenceNumber: string } | { ok: false; message?: string } | null;

      if (!response.ok || !data || !data.ok) {
        setSubmitError(
          data && !data.ok && data.message
            ? data.message
            : 'Unable to send your enquiry right now. Please retry or reach us via WhatsApp.'
        );
        return;
      }

      const draft = buildDraftMessage();
      setSubmittedEnquiry({
        referenceNumber: data.referenceNumber,
        subject: `[${data.referenceNumber}] ${draft.subject}`,
        body: `Reference: ${data.referenceNumber}\n\n${draft.body}`,
      });
      setCopied(false);
    } catch {
      setSubmitError(
        'Network error while sending your enquiry. Please retry or contact us via WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitEnquiry();
  };

  const handleCopyDraft = async () => {
    const textToCopy = submittedEnquiry?.body ?? buildDraftMessage().body;
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const phoneDisabled = isPlaceholderValue(config.contact.phoneRaw);
  const emailDisabled = isPlaceholderValue(config.contact.email);
  const whatsappDisabled = isPlaceholderValue(config.contact.whatsappNumber);
  const directionsDisabled = isPlaceholderValue(config.contact.googleMapsDirectionsUrl);
  const igDisabled = isPlaceholderValue(config.contact.social.instagramUrl);
  const facebookUrl = config.contact.social.facebookUrl?.trim() ?? '';
  const showFacebook = facebookUrl !== '' && !isPlaceholderValue(facebookUrl);
  const facebookHandle =
    config.contact.social.facebookHandle?.trim() || config.brand.name;
  const hasMapEmbed = Boolean(
    config.contact.googleMapsEmbedUrl &&
    !isPlaceholderValue(config.contact.googleMapsEmbedUrl)
  );

  const directWhatsappUrl = buildWhatsAppUrl(
    config.contact.whatsappNumber,
    `Hello ${config.brand.name}, I would like to connect with your hospitality team.`
  );
  const fallbackDraft = buildDraftMessage();

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-brand-ivory text-brand-charcoal py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold-deep mb-3">
            {config.contact.eyebrow}
          </p>
          <h2
            id="contact-heading"
            className="font-editorial text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] tracking-tight text-brand-charcoal mb-3"
            style={{ textWrap: 'balance' }}
          >
            {config.contact.heading}
          </h2>
          <p className="text-sm sm:text-base text-brand-charcoal/75 leading-relaxed">
            {config.contact.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Column: Location, Map, Hours, Direct Contact & Social */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-brand-white border border-brand-beige p-6 sm:p-8 space-y-6">
              {/* Address & Directions */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-brand-gold-deep">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Location &amp; Directions</span>
                </div>

                <address className="not-italic text-base text-brand-charcoal leading-relaxed">
                  {config.contact.addressLines.map((line, i) => (
                    <span key={i} className="block">
                      {line}
                    </span>
                  ))}
                  <span className="block text-sm text-brand-charcoal/70 mt-0.5">
                    {config.contact.cityCountry}
                  </span>
                </address>

                {hasMapEmbed && (
                  <div className="aspect-[16/10] w-full overflow-hidden border border-brand-beige bg-brand-ivory">
                    <iframe
                      title={`${config.brand.name} location map`}
                      src={config.contact.googleMapsEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full border-0"
                    />
                  </div>
                )}

                {!directionsDisabled && (
                  <a
                    href={config.contact.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-11 inline-flex items-center gap-2 px-5 py-2.5 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase hover:bg-brand-gold-deep transition-colors"
                  >
                    <Navigation
                      className="w-3.5 h-3.5 text-brand-gold"
                      aria-hidden="true"
                    />
                    <span>Google Maps Directions</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>

              {/* Opening Hours (derived from structured schedule) */}
              <div className="pt-6 border-t border-brand-beige space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-brand-gold-deep">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  <span>Opening Hours</span>
                </div>
                <dl className="space-y-2 text-sm">
                  {hoursGroups.map((entry) => (
                    <div
                      key={entry.days}
                      className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                    >
                      <dt className="font-medium text-brand-charcoal">{entry.days}</dt>
                      <dd className="text-brand-charcoal/75 tabular-nums">
                        {entry.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Direct Channels */}
              <div className="pt-6 border-t border-brand-beige space-y-2 text-sm">
                {phoneDisabled ? (
                  <div className="flex items-center gap-3 min-h-11 text-brand-charcoal tabular-nums">
                    <Phone
                      className="w-4 h-4 text-brand-gold-deep shrink-0"
                      aria-hidden="true"
                    />
                    <span>{config.contact.phoneDisplay}</span>
                  </div>
                ) : (
                  <a
                    href={`tel:${config.contact.phoneRaw}`}
                    className="flex items-center gap-3 min-h-11 text-brand-charcoal hover:text-brand-gold-deep transition-colors tabular-nums"
                  >
                    <Phone
                      className="w-4 h-4 text-brand-gold-deep shrink-0"
                      aria-hidden="true"
                    />
                    <span>{config.contact.phoneDisplay}</span>
                  </a>
                )}

                {emailDisabled ? (
                  <div className="flex items-center gap-3 min-h-11 text-brand-charcoal break-all">
                    <Mail
                      className="w-4 h-4 text-brand-gold-deep shrink-0"
                      aria-hidden="true"
                    />
                    <span>{config.contact.email}</span>
                  </div>
                ) : (
                  <a
                    href={`mailto:${config.contact.email}`}
                    className="flex items-center gap-3 min-h-11 text-brand-charcoal hover:text-brand-gold-deep transition-colors break-all"
                  >
                    <Mail
                      className="w-4 h-4 text-brand-gold-deep shrink-0"
                      aria-hidden="true"
                    />
                    <span>{config.contact.email}</span>
                  </a>
                )}

                {!whatsappDisabled && (
                  <a
                    href={directWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 min-h-11 text-brand-charcoal hover:text-brand-gold-deep transition-colors"
                  >
                    <MessageCircle
                      className="w-4 h-4 text-brand-gold-deep shrink-0"
                      aria-hidden="true"
                    />
                    <span>WhatsApp Concierge Desk</span>
                  </a>
                )}
              </div>

              {/* Social Links */}
              <div className="pt-6 border-t border-brand-beige flex flex-wrap items-center gap-5 text-xs font-semibold tracking-wider uppercase">
                {igDisabled ? (
                  <span className="inline-flex items-center gap-2 min-h-11 text-brand-charcoal/55">
                    <Instagram className="w-4 h-4" aria-hidden="true" />
                    <span>{config.contact.social.instagramHandle}</span>
                  </span>
                ) : (
                  <a
                    href={config.contact.social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-11 text-brand-charcoal hover:text-brand-gold-deep transition-colors"
                  >
                    <Instagram className="w-4 h-4" aria-hidden="true" />
                    <span>{config.contact.social.instagramHandle}</span>
                  </a>
                )}

                {showFacebook && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-11 text-brand-charcoal hover:text-brand-gold-deep transition-colors"
                  >
                    <Facebook className="w-4 h-4" aria-hidden="true" />
                    <span>{facebookHandle}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Live Contact Enquiry Form */}
          <div className="lg:col-span-7 bg-brand-white border border-brand-beige p-6 sm:p-10">
            <div className="mb-6 pb-5 border-b border-brand-beige">
              <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal mb-2">
                {config.contact.formHeading}
              </h3>
              <p className="text-xs text-brand-charcoal/70 leading-relaxed">
                {config.contact.formNotice}
              </p>
            </div>

            {submittedEnquiry ? (
              <div className="space-y-6" role="status" aria-live="polite">
                <div>
                  <p className="text-xs font-semibold tracking-wider uppercase text-brand-gold-deep">
                    Reference {submittedEnquiry.referenceNumber}
                  </p>
                  <h4 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal mt-0.5">
                    Enquiry Sent to Hospitality Desk
                  </h4>
                  <p className="text-sm text-brand-charcoal/75 mt-1">
                    Thank you for writing to us. Our concierge team will respond shortly
                    to {form.email.trim()}.
                  </p>
                </div>

                <pre className="bg-brand-ivory border border-brand-beige p-4 sm:p-5 text-xs sm:text-sm text-brand-charcoal whitespace-pre-wrap font-sans leading-relaxed">
                  {submittedEnquiry.body}
                </pre>

                <div className="flex flex-wrap items-center gap-3">
                  {!whatsappDisabled && (
                    <a
                      href={buildWhatsAppUrl(
                        config.contact.whatsappNumber,
                        submittedEnquiry.body
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-12 inline-flex items-center justify-center gap-2 px-5 py-3 border border-brand-charcoal text-brand-charcoal text-xs font-semibold tracking-wider uppercase hover:bg-brand-ivory transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Follow Up on WhatsApp</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="min-h-12 inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold tracking-wider uppercase text-brand-charcoal/80 hover:text-brand-charcoal"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="w-4 h-4 text-brand-success"
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      formStartedAtRef.current = Date.now();
                      setSubmittedEnquiry(null);
                    }}
                    className="min-h-12 px-3 py-3 text-xs font-semibold text-brand-gold-deep underline underline-offset-4"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Spam trap honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-company">Leave this field empty</label>
                  <input
                    id="contact-company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.honeypot}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, honeypot: e.target.value }))
                    }
                  />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="bg-brand-ivory border border-brand-danger p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2.5 text-sm text-brand-danger">
                      <AlertCircle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => void submitEnquiry()}
                        disabled={isSubmitting}
                        className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase hover:bg-brand-gold-deep transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </button>

                      {!whatsappDisabled && (
                        <a
                          href={buildWhatsAppUrl(
                            config.contact.whatsappNumber,
                            fallbackDraft.body
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 border border-brand-charcoal text-xs font-semibold tracking-wider uppercase text-brand-charcoal hover:bg-brand-white"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send via WhatsApp instead</span>
                        </a>
                      )}

                      {!emailDisabled && (
                        <a
                          href={`mailto:${config.contact.email}?subject=${encodeURIComponent(
                            fallbackDraft.subject
                          )}&body=${encodeURIComponent(fallbackDraft.body)}`}
                          className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 border border-brand-charcoal/40 text-xs font-semibold tracking-wider uppercase text-brand-charcoal hover:bg-brand-white"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Email Client</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={handleCopyDraft}
                        className="min-h-11 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-brand-charcoal/80 hover:text-brand-charcoal"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copied ? 'Copied' : 'Copy Text'}</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                    >
                      Your Name *
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, name: val }));
                        setErrors((prev) =>
                          prev.name ? { ...prev, name: undefined } : prev
                        );
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Full name"
                      className="w-full min-h-11 px-4 py-2.5 bg-brand-ivory/45 border border-brand-beige text-sm text-brand-charcoal focus:outline-none focus:border-brand-charcoal"
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-brand-danger"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                    >
                      Phone Number *
                    </label>
                    <input
                      ref={phoneRef}
                      id="contact-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      maxLength={22}
                      value={form.phone}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, phone: val }));
                        setErrors((prev) =>
                          prev.phone ? { ...prev, phone: undefined } : prev
                        );
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                      placeholder="+91 98200 00000"
                      className="w-full min-h-11 px-4 py-2.5 bg-brand-ivory/45 border border-brand-beige text-sm text-brand-charcoal tabular-nums focus:outline-none focus:border-brand-charcoal"
                    />
                    {errors.phone && (
                      <p
                        id="contact-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs text-brand-danger"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    ref={emailRef}
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={160}
                    value={form.email}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({ ...prev, email: val }));
                      setErrors((prev) =>
                        prev.email ? { ...prev, email: undefined } : prev
                      );
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    placeholder="you@domain.com"
                    className="w-full min-h-11 px-4 py-2.5 bg-brand-ivory/45 border border-brand-beige text-sm text-brand-charcoal focus:outline-none focus:border-brand-charcoal"
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1.5 text-xs text-brand-danger"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                  >
                    Message *
                  </label>
                  <textarea
                    ref={messageRef}
                    id="contact-message"
                    rows={4}
                    required
                    maxLength={1500}
                    value={form.message}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({ ...prev, message: val }));
                      setErrors((prev) =>
                        prev.message ? { ...prev, message: undefined } : prev
                      );
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'contact-message-error' : undefined
                    }
                    placeholder="Private dining inquiry, dietary question, feedback, or event details..."
                    className="w-full px-4 py-2.5 bg-brand-ivory/45 border border-brand-beige text-sm text-brand-charcoal focus:outline-none focus:border-brand-charcoal"
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="mt-1.5 text-xs text-brand-danger"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Privacy Consent */}
                <div>
                  <div className="flex items-start gap-3">
                    <input
                      ref={consentRef}
                      id="contact-consent"
                      type="checkbox"
                      checked={form.privacyConsent}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setForm((prev) => ({ ...prev, privacyConsent: checked }));
                        setErrors((prev) =>
                          prev.privacyConsent
                            ? { ...prev, privacyConsent: undefined }
                            : prev
                        );
                      }}
                      aria-invalid={Boolean(errors.privacyConsent)}
                      aria-describedby={
                        errors.privacyConsent ? 'contact-consent-error' : undefined
                      }
                      className="mt-1 w-5 h-5 accent-brand-charcoal shrink-0"
                    />
                    <label
                      htmlFor="contact-consent"
                      className="text-xs text-brand-charcoal/80 leading-relaxed"
                    >
                      {config.contact.privacyConsentLabel}{' '}
                      <button
                        type="button"
                        onClick={() => openLegalPage('privacy')}
                        className="font-semibold text-brand-gold-deep hover:text-brand-charcoal underline underline-offset-4"
                      >
                        Read Privacy Policy
                      </button>
                    </label>
                  </div>
                  {errors.privacyConsent && (
                    <p
                      id="contact-consent-error"
                      role="alert"
                      className="mt-1.5 text-xs text-brand-danger"
                    >
                      {errors.privacyConsent}
                    </p>
                  )}
                </div>

                <TurnstileWidget onToken={setTurnstileToken} />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-12 inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase hover:bg-brand-gold-deep disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{config.contact.submittingLabel}</span>
                    </>
                  ) : (
                    <span>{config.contact.submitLabel}</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
