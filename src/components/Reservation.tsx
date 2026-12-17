import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { reservationSchema } from '../../shared/schemas';
import { useRestaurant } from '../context/RestaurantContext';
import { buildWhatsAppUrl, isPlaceholderValue } from '../utils/formatters';
import {
  addDaysToIsoDate,
  findNextValidDate,
  getAvailableSlotsForDate,
  getWeekdayFromIsoDate,
  getZonedNow,
} from '../utils/hours';
import { TurnstileWidget } from './TurnstileWidget';

interface ReservationFormState {
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guests: string;
  specialRequests: string;
  privacyConsent: boolean;
  honeypot: string;
}

type ReservationErrorField =
  | 'name'
  | 'phone'
  | 'email'
  | 'date'
  | 'time'
  | 'guests'
  | 'specialRequests'
  | 'privacyConsent';

type ReservationErrors = Partial<Record<ReservationErrorField, string>>;

interface SubmittedResult {
  referenceNumber: string;
  summaryText: string;
}

export function Reservation() {
  const { config, prefilledReservationNote, setPrefilledReservationNote, openLegalPage } =
    useRestaurant();

  const timeZone = config.reservation.timeZone;

  const { minDate, maxDate, initialDate, initialSlots } = useMemo(() => {
    const now = new Date();
    const zonedToday = getZonedNow(now, timeZone).isoDate;
    const max = addDaysToIsoDate(zonedToday, config.reservation.advanceBookingDays);
    const nextValid = findNextValidDate(
      config.openingHoursSchedule,
      config.reservation.minLeadMinutes,
      config.reservation.advanceBookingDays,
      now,
      timeZone
    );
    const slots = getAvailableSlotsForDate(
      nextValid,
      config.openingHoursSchedule,
      config.reservation.minLeadMinutes,
      now,
      timeZone
    );
    return {
      minDate: zonedToday,
      maxDate: max,
      initialDate: nextValid,
      initialSlots: slots,
    };
  }, [
    config.openingHoursSchedule,
    config.reservation.advanceBookingDays,
    config.reservation.minLeadMinutes,
    timeZone,
  ]);

  const [form, setForm] = useState<ReservationFormState>(() => ({
    name: '',
    phone: '',
    email: '',
    date: initialDate,
    time: initialSlots[0]?.label ?? '',
    guests: '2',
    specialRequests: '',
    privacyConsent: false,
    honeypot: '',
  }));

  const [errors, setErrors] = useState<ReservationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<SubmittedResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');

  const formStartedAtRef = useRef<number>(0);
  useEffect(() => {
    formStartedAtRef.current = Date.now();
  }, []);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSelectElement>(null);
  const guestsRef = useRef<HTMLSelectElement>(null);
  const requestsRef = useRef<HTMLTextAreaElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const availableSlots = useMemo(() => {
    return getAvailableSlotsForDate(
      form.date,
      config.openingHoursSchedule,
      config.reservation.minLeadMinutes,
      new Date(),
      timeZone
    );
  }, [
    form.date,
    config.openingHoursSchedule,
    config.reservation.minLeadMinutes,
    timeZone,
  ]);

  const selectedDayRule = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return null;
    const weekdayIdx = getWeekdayFromIsoDate(form.date);
    return config.openingHoursSchedule.find((d) => d.dayIndex === weekdayIdx) ?? null;
  }, [form.date, config.openingHoursSchedule]);

  const isClosedDay = Boolean(selectedDayRule?.isClosed);
  const isLargePartySelected = form.guests === 'more';

  const resolvedTime =
    availableSlots.length === 0
      ? ''
      : availableSlots.some((slot) => slot.label === form.time)
        ? form.time
        : availableSlots[0].label;

  const displayedSpecialRequests = form.specialRequests || prefilledReservationNote;

  const buildFallbackMessage = useCallback(() => {
    return [
      `Hello ${config.brand.name},`,
      `I would like to request a table reservation:`,
      `• Name: ${form.name.trim() || 'Guest'}`,
      `• Phone: ${form.phone.trim() || 'Not provided'}`,
      `• Email: ${form.email.trim() || 'Not provided'}`,
      `• Date: ${form.date}`,
      `• Seating Time: ${resolvedTime || 'To be confirmed'}`,
      `• Party Size: ${
        isLargePartySelected
          ? `${config.reservation.maxPartySize + 1}+ Guests`
          : `${form.guests} ${Number(form.guests) === 1 ? 'Guest' : 'Guests'}`
      }`,
      displayedSpecialRequests.trim()
        ? `• Special Requests: ${displayedSpecialRequests.trim()}`
        : null,
      '',
      'Please let me know if this table is available and confirmed.',
    ]
      .filter(Boolean)
      .join('\n');
  }, [
    config.brand.name,
    config.reservation.maxPartySize,
    displayedSpecialRequests,
    form.date,
    form.email,
    form.guests,
    form.name,
    form.phone,
    isLargePartySelected,
    resolvedTime,
  ]);

  const focusFirstError = (validationErrors: ReservationErrors) => {
    const order: [ReservationErrorField, React.RefObject<HTMLElement | null>][] = [
      ['name', nameRef],
      ['phone', phoneRef],
      ['email', emailRef],
      ['date', dateRef],
      ['time', timeRef],
      ['guests', guestsRef],
      ['specialRequests', requestsRef],
      ['privacyConsent', consentRef],
    ];
    for (const [field, ref] of order) {
      if (validationErrors[field]) {
        ref.current?.focus();
        break;
      }
    }
  };

  const validateAndBuildPayload = () => {
    const nextErrors: ReservationErrors = {};

    if (isLargePartySelected) {
      nextErrors.guests = config.reservation.largePartyMessage;
    }

    if (!form.date) {
      nextErrors.date = 'Select a reservation date.';
    } else if (form.date < minDate) {
      nextErrors.date = 'Reservation date cannot be in the past.';
    } else if (form.date > maxDate) {
      nextErrors.date = `Reservations are open up to ${config.reservation.advanceBookingDays} days ahead.`;
    } else if (isClosedDay && selectedDayRule) {
      nextErrors.date = `${config.brand.name} is closed on ${selectedDayRule.dayName}s. Please select another day.`;
    } else if (availableSlots.length === 0) {
      nextErrors.date =
        'No remaining seating slots meet the 2-hour notice window today. Please choose another date.';
    }

    const parsed = reservationSchema.safeParse({
      name: form.name,
      phone: form.phone,
      email: form.email,
      date: form.date,
      time: resolvedTime,
      guests: isLargePartySelected ? 1 : Number(form.guests),
      specialRequests: displayedSpecialRequests,
      privacyConsent: form.privacyConsent,
      honeypot: form.honeypot,
      formStartedAt: formStartedAtRef.current,
      turnstileToken: turnstileToken || undefined,
    });

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as ReservationErrorField | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
    }

    if (
      !nextErrors.date &&
      availableSlots.length > 0 &&
      !availableSlots.some((s) => s.label === resolvedTime)
    ) {
      nextErrors.time = 'Select an available seating slot for the chosen date.';
    }

    return { nextErrors, parsed };
  };

  const submitReservation = async () => {
    const { nextErrors, parsed } = validateAndBuildPayload();
    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length > 0 || !parsed.success) {
      focusFirstError(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/reservation', {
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
            : 'We could not send your reservation request right now. Please retry or send via WhatsApp.'
        );
        return;
      }

      const summaryText = [
        `Reference: ${data.referenceNumber}`,
        buildFallbackMessage(),
      ].join('\n\n');

      setSubmittedResult({
        referenceNumber: data.referenceNumber,
        summaryText,
      });
      setCopied(false);
    } catch {
      setSubmitError(
        'Network error while sending your reservation request. Please retry or contact us via WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitReservation();
  };

  const handleCopy = async () => {
    const textToCopy = submittedResult?.summaryText ?? buildFallbackMessage();
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappMissing = isPlaceholderValue(config.contact.whatsappNumber);
  const phoneDisabled = isPlaceholderValue(config.contact.phoneRaw);
  const whatsappUrl = buildWhatsAppUrl(
    config.contact.whatsappNumber,
    submittedResult?.summaryText ?? buildFallbackMessage()
  );

  return (
    <section
      id="reservations"
      aria-labelledby="reservation-heading"
      className="bg-brand-white text-brand-charcoal py-20 md:py-28 border-b border-brand-beige"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Policy & Desk Notes */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold-deep mb-3">
                {config.reservation.eyebrow}
              </p>
              <h2
                id="reservation-heading"
                className="font-editorial text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] tracking-tight text-brand-charcoal mb-4"
                style={{ textWrap: 'balance' }}
              >
                {config.reservation.heading}
              </h2>
              <p className="text-sm sm:text-base text-brand-charcoal/75 leading-relaxed mb-8">
                {config.reservation.intro}
              </p>

              <div className="border-t border-brand-beige pt-6 space-y-3">
                <h3 className="text-xs font-semibold tracking-wider uppercase text-brand-charcoal">
                  Dining Room Notes
                </h3>
                <ul className="space-y-2.5 text-sm text-brand-charcoal/75 leading-relaxed">
                  {config.reservation.seatingPolicy.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-brand-gold-deep font-editorial text-base leading-snug">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-brand-ivory border border-brand-beige p-5 text-xs text-brand-charcoal/80 leading-relaxed space-y-3">
              <p>{config.reservation.confirmationNotice}</p>
              <div className="pt-2 border-t border-brand-beige flex flex-wrap items-center justify-between gap-3">
                {phoneDisabled ? (
                  <span className="font-medium text-brand-charcoal tabular-nums">
                    Desk: {config.contact.phoneDisplay}
                  </span>
                ) : (
                  <a
                    href={`tel:${config.contact.phoneRaw}`}
                    className="inline-flex items-center gap-1.5 min-h-11 font-medium text-brand-charcoal hover:text-brand-gold-deep tabular-nums"
                  >
                    <Phone
                      className="w-3.5 h-3.5 text-brand-gold-deep"
                      aria-hidden="true"
                    />
                    <span>Desk: {config.contact.phoneDisplay}</span>
                  </a>
                )}
                {!whatsappMissing && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-11 font-semibold text-brand-gold-deep hover:text-brand-charcoal"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Direct WhatsApp Desk</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Live Reservation Submission Form */}
          <div className="lg:col-span-7 bg-brand-ivory border border-brand-beige p-6 sm:p-10">
            {submittedResult ? (
              <div className="space-y-6" role="status" aria-live="polite">
                <div className="flex items-start gap-3">
                  <CalendarCheck
                    className="w-6 h-6 text-brand-success shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold tracking-wider uppercase text-brand-gold-deep">
                      Reference {submittedResult.referenceNumber}
                    </p>
                    <h3 className="font-editorial text-3xl font-medium text-brand-charcoal mt-0.5">
                      Reservation Request Received
                    </h3>
                    <p className="text-sm text-brand-charcoal/75 mt-1">
                      We have emailed a receipt to {form.email.trim()}. Your table request
                      is pending until confirmed directly by our hospitality desk.
                    </p>
                  </div>
                </div>

                <pre className="bg-brand-white border border-brand-beige p-4 sm:p-5 text-xs sm:text-sm text-brand-charcoal whitespace-pre-wrap font-sans leading-relaxed tabular-nums">
                  {submittedResult.summaryText}
                </pre>

                <div className="flex flex-wrap items-center gap-3">
                  {!whatsappMissing && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-12 inline-flex items-center justify-center gap-2 px-5 py-3 border border-brand-charcoal bg-brand-white text-brand-charcoal text-xs font-semibold tracking-wider uppercase hover:bg-brand-charcoal hover:text-brand-ivory transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Follow Up on WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-12 inline-flex items-center justify-center gap-2 px-5 py-3 border border-brand-charcoal/30 bg-brand-white text-brand-charcoal text-xs font-semibold tracking-wider uppercase hover:border-brand-charcoal transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="w-4 h-4 text-brand-success"
                          aria-hidden="true"
                        />
                        <span>Copied Details</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Details</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      formStartedAtRef.current = Date.now();
                      setSubmittedResult(null);
                    }}
                    className="min-h-12 px-4 py-3 text-xs font-semibold tracking-wider uppercase text-brand-charcoal/80 hover:text-brand-charcoal underline underline-offset-4"
                  >
                    New Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Spam trap honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="res-website">Leave this field empty</label>
                  <input
                    id="res-website"
                    name="website"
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
                    className="bg-brand-white border border-brand-danger p-4 space-y-3"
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
                        onClick={() => void submitReservation()}
                        disabled={isSubmitting}
                        className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase hover:bg-brand-gold-deep transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </button>

                      {!whatsappMissing && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 border border-brand-charcoal text-xs font-semibold tracking-wider uppercase text-brand-charcoal hover:bg-brand-ivory"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send via WhatsApp instead</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={handleCopy}
                        className="min-h-11 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-brand-charcoal/80 hover:text-brand-charcoal"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copied ? 'Copied' : 'Copy Details'}</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="res-name"
                      className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                    >
                      Guest Name *
                    </label>
                    <input
                      ref={nameRef}
                      id="res-name"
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
                      aria-describedby={errors.name ? 'res-name-error' : undefined}
                      placeholder="e.g. Aarav Kapoor"
                      className="w-full min-h-11 px-4 py-2.5 bg-brand-white border border-brand-beige text-sm text-brand-charcoal focus:outline-none focus:border-brand-charcoal"
                    />
                    {errors.name && (
                      <p
                        id="res-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-brand-danger"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="res-phone"
                      className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      ref={phoneRef}
                      id="res-phone"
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
                      aria-describedby={errors.phone ? 'res-phone-error' : undefined}
                      placeholder="+91 98200 00000"
                      className="w-full min-h-11 px-4 py-2.5 bg-brand-white border border-brand-beige text-sm text-brand-charcoal tabular-nums focus:outline-none focus:border-brand-charcoal"
                    />
                    {errors.phone && (
                      <p
                        id="res-phone-error"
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
                    htmlFor="res-email"
                    className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    ref={emailRef}
                    id="res-email"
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
                    aria-describedby={errors.email ? 'res-email-error' : undefined}
                    placeholder="guest@domain.com"
                    className="w-full min-h-11 px-4 py-2.5 bg-brand-white border border-brand-beige text-sm text-brand-charcoal focus:outline-none focus:border-brand-charcoal"
                  />
                  {errors.email && (
                    <p
                      id="res-email-error"
                      role="alert"
                      className="mt-1.5 text-xs text-brand-danger"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label
                      htmlFor="res-date"
                      className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                    >
                      Date (IST) *
                    </label>
                    <input
                      ref={dateRef}
                      id="res-date"
                      type="date"
                      required
                      min={minDate}
                      max={maxDate}
                      value={form.date}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, date: val }));
                        setErrors((prev) =>
                          prev.date || prev.time
                            ? { ...prev, date: undefined, time: undefined }
                            : prev
                        );
                      }}
                      aria-invalid={Boolean(errors.date || isClosedDay)}
                      aria-describedby={
                        errors.date
                          ? 'res-date-error'
                          : isClosedDay
                            ? 'res-date-closed-note'
                            : undefined
                      }
                      className="w-full min-h-11 px-3.5 py-2.5 bg-brand-white border border-brand-beige text-sm text-brand-charcoal tabular-nums focus:outline-none focus:border-brand-charcoal"
                    />
                    {errors.date ? (
                      <p
                        id="res-date-error"
                        role="alert"
                        className="mt-1.5 text-xs text-brand-danger"
                      >
                        {errors.date}
                      </p>
                    ) : isClosedDay && selectedDayRule ? (
                      <p
                        id="res-date-closed-note"
                        className="mt-1.5 text-xs text-brand-danger"
                      >
                        Closed on {selectedDayRule.dayName}s ({selectedDayRule.closedNote}
                        ).
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="res-time"
                      className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                    >
                      Seating Time *
                    </label>
                    <select
                      ref={timeRef}
                      id="res-time"
                      value={resolvedTime}
                      disabled={availableSlots.length === 0}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, time: val }));
                        setErrors((prev) =>
                          prev.time ? { ...prev, time: undefined } : prev
                        );
                      }}
                      aria-invalid={Boolean(errors.time)}
                      aria-describedby={errors.time ? 'res-time-error' : undefined}
                      className="w-full min-h-11 px-3.5 py-2.5 bg-brand-white border border-brand-beige text-sm text-brand-charcoal tabular-nums disabled:opacity-60 focus:outline-none focus:border-brand-charcoal"
                    >
                      {availableSlots.length === 0 ? (
                        <option value="">No slots available</option>
                      ) : (
                        availableSlots.map((slot) => (
                          <option key={slot.label} value={slot.label}>
                            {slot.label}
                          </option>
                        ))
                      )}
                    </select>
                    {errors.time && (
                      <p
                        id="res-time-error"
                        role="alert"
                        className="mt-1.5 text-xs text-brand-danger"
                      >
                        {errors.time}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="res-guests"
                      className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                    >
                      Guests *
                    </label>
                    <select
                      ref={guestsRef}
                      id="res-guests"
                      value={form.guests}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, guests: val }));
                        setErrors((prev) =>
                          prev.guests ? { ...prev, guests: undefined } : prev
                        );
                      }}
                      aria-invalid={Boolean(errors.guests || isLargePartySelected)}
                      aria-describedby={
                        errors.guests || isLargePartySelected
                          ? 'res-guests-error'
                          : undefined
                      }
                      className="w-full min-h-11 px-3.5 py-2.5 bg-brand-white border border-brand-beige text-sm text-brand-charcoal tabular-nums focus:outline-none focus:border-brand-charcoal"
                    >
                      {Array.from(
                        { length: config.reservation.maxPartySize },
                        (_, idx) => idx + 1
                      ).map((num) => (
                        <option key={num} value={String(num)}>
                          {num} {num === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                      <option value="more">
                        {config.reservation.maxPartySize + 1}+ Guests (Please call us)
                      </option>
                    </select>
                  </div>
                </div>

                {(isLargePartySelected || errors.guests) && (
                  <div
                    id="res-guests-error"
                    role="alert"
                    className="bg-brand-white border border-brand-gold-deep/60 p-4 text-xs text-brand-charcoal leading-relaxed space-y-2"
                  >
                    <p>{errors.guests ?? config.reservation.largePartyMessage}</p>
                    {!phoneDisabled && (
                      <a
                        href={`tel:${config.contact.phoneRaw}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-brand-gold-deep hover:text-brand-charcoal underline underline-offset-4"
                      >
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Call Hospitality Desk: {config.contact.phoneDisplay}</span>
                      </a>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="res-requests"
                    className="block text-xs font-semibold tracking-wider uppercase text-brand-charcoal mb-2"
                  >
                    Special Requests (Optional)
                  </label>
                  <textarea
                    ref={requestsRef}
                    id="res-requests"
                    rows={3}
                    maxLength={600}
                    value={displayedSpecialRequests}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (prefilledReservationNote) {
                        setPrefilledReservationNote('');
                      }
                      setForm((prev) => ({ ...prev, specialRequests: val }));
                      setErrors((prev) =>
                        prev.specialRequests
                          ? { ...prev, specialRequests: undefined }
                          : prev
                      );
                    }}
                    aria-invalid={Boolean(errors.specialRequests)}
                    aria-describedby={
                      errors.specialRequests ? 'res-requests-error' : undefined
                    }
                    placeholder="Dietary preferences, anniversary celebration, seating preference..."
                    className="w-full px-4 py-2.5 bg-brand-white border border-brand-beige text-sm text-brand-charcoal focus:outline-none focus:border-brand-charcoal"
                  />
                  {errors.specialRequests && (
                    <p
                      id="res-requests-error"
                      role="alert"
                      className="mt-1.5 text-xs text-brand-danger"
                    >
                      {errors.specialRequests}
                    </p>
                  )}
                </div>

                {/* Privacy Consent */}
                <div>
                  <div className="flex items-start gap-3">
                    <input
                      ref={consentRef}
                      id="res-consent"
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
                        errors.privacyConsent ? 'res-consent-error' : undefined
                      }
                      className="mt-1 w-5 h-5 accent-brand-charcoal shrink-0"
                    />
                    <label
                      htmlFor="res-consent"
                      className="text-xs text-brand-charcoal/80 leading-relaxed"
                    >
                      {config.reservation.privacyConsentLabel}{' '}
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
                      id="res-consent-error"
                      role="alert"
                      className="mt-1.5 text-xs text-brand-danger"
                    >
                      {errors.privacyConsent}
                    </p>
                  )}
                </div>

                <TurnstileWidget onToken={setTurnstileToken} />

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting || isLargePartySelected}
                    className="min-h-12 inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 hover:bg-brand-gold-deep disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>{config.reservation.submittingLabel}</span>
                      </>
                    ) : (
                      <span>{config.reservation.submitLabel}</span>
                    )}
                  </button>

                  <span className="text-xs text-brand-charcoal/70">
                    Pending restaurant confirmation via email or phone
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
