import { WeekdaySchedule } from '../types/restaurant';

export const RESTAURANT_TIME_ZONE = 'Asia/Kolkata';

const WEEKDAY_SHORT_TO_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export interface ZonedNow {
  isoDate: string;
  weekdayIndex: number;
  minutesSinceMidnight: number;
}

/**
 * Resolve current date, weekday (0=Sun..6=Sat), and minutes since midnight
 * in the restaurant's configured time zone (default Asia/Kolkata) using Intl.
 */
export function getZonedNow(
  now: Date = new Date(),
  timeZone: string = RESTAURANT_TIME_ZONE
): ZonedNow {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? '';

  const year = get('year');
  const month = get('month');
  const day = get('day');
  const weekdayShort = get('weekday');
  const hourRaw = Number(get('hour'));
  const hour = hourRaw === 24 ? 0 : hourRaw;
  const minute = Number(get('minute'));

  return {
    isoDate: `${year}-${month}-${day}`,
    weekdayIndex: WEEKDAY_SHORT_TO_INDEX[weekdayShort] ?? 0,
    minutesSinceMidnight: hour * 60 + minute,
  };
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const day = String(utc.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getWeekdayFromIsoDate(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  return utc.getUTCDay();
}

export function parseTime24ToMinutes(time24: string): number {
  const [h, m] = time24.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export interface AvailableTimeSlot {
  label: string;
  time24: string;
  service: string;
}

/**
 * Return valid reservation slots for the given ISO date, respecting closed days,
 * that weekday's service windows, and minimum lead time when booking for today in IST.
 */
export function getAvailableSlotsForDate(
  isoDate: string,
  schedule: WeekdaySchedule[],
  minLeadMinutes: number,
  now: Date = new Date(),
  timeZone: string = RESTAURANT_TIME_ZONE
): AvailableTimeSlot[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return [];
  const zonedNow = getZonedNow(now, timeZone);
  if (isoDate < zonedNow.isoDate) return [];

  const weekdayIndex = getWeekdayFromIsoDate(isoDate);
  const dayRule = schedule.find((entry) => entry.dayIndex === weekdayIndex);
  if (!dayRule || dayRule.isClosed) return [];

  const isToday = isoDate === zonedNow.isoDate;
  const minAllowedMinutes = zonedNow.minutesSinceMidnight + minLeadMinutes;

  const validSlots: AvailableTimeSlot[] = [];
  for (const window of dayRule.windows) {
    for (const slot of window.slots) {
      const slotMinutes = parseTime24ToMinutes(slot.time24);
      if (isToday && slotMinutes < minAllowedMinutes) {
        continue;
      }
      validSlots.push({
        label: slot.label,
        time24: slot.time24,
        service: window.service,
      });
    }
  }
  return validSlots;
}

/**
 * Find the earliest date (from today up to advanceBookingDays) that has at least one bookable slot.
 */
export function findNextValidDate(
  schedule: WeekdaySchedule[],
  minLeadMinutes: number,
  advanceBookingDays: number,
  now: Date = new Date(),
  timeZone: string = RESTAURANT_TIME_ZONE
): string {
  const zonedNow = getZonedNow(now, timeZone);
  for (let offset = 0; offset <= advanceBookingDays; offset++) {
    const candidate = addDaysToIsoDate(zonedNow.isoDate, offset);
    const slots = getAvailableSlotsForDate(
      candidate,
      schedule,
      minLeadMinutes,
      now,
      timeZone
    );
    if (slots.length > 0) {
      return candidate;
    }
  }
  return zonedNow.isoDate;
}

export interface GroupedHoursDisplay {
  days: string;
  hours: string;
}

/**
 * Derive grouped display lines from the structured weekday schedule so Hero,
 * Contact, Footer, and JSON-LD always match.
 */
export function formatOpeningHoursGroups(
  schedule: WeekdaySchedule[]
): GroupedHoursDisplay[] {
  // Order Tuesday..Monday for clean hospitality presentation
  const hospitalityOrder: Record<number, number> = {
    2: 0,
    3: 1,
    4: 2,
    5: 3,
    6: 4,
    0: 5,
    1: 6,
  };
  const ordered = [...schedule].sort(
    (a, b) => (hospitalityOrder[a.dayIndex] ?? 7) - (hospitalityOrder[b.dayIndex] ?? 7)
  );

  const groups: { days: string[]; hoursText: string }[] = [];

  for (const day of ordered) {
    const hoursText = day.isClosed
      ? (day.closedNote ?? 'Closed')
      : day.windows.map((w) => w.displayRange).join(' · ');

    const last = groups[groups.length - 1];
    if (last && last.hoursText === hoursText) {
      last.days.push(day.dayName);
    } else {
      groups.push({ days: [day.dayName], hoursText });
    }
  }

  return groups.map((group) => ({
    days:
      group.days.length === 1
        ? group.days[0]
        : `${group.days[0]} – ${group.days[group.days.length - 1]}`,
    hours: group.hoursText,
  }));
}

export function deriveHeroHoursSummary(schedule: WeekdaySchedule[]): string {
  const openDays = schedule.filter((d) => !d.isClosed);
  if (openDays.length === 0) return 'See Opening Hours';
  const ordered = [...openDays].sort((a, b) => {
    const orderA = a.dayIndex === 0 ? 7 : a.dayIndex;
    const orderB = b.dayIndex === 0 ? 7 : b.dayIndex;
    return orderA - orderB;
  });
  const first = ordered[0];
  const last = ordered[ordered.length - 1];
  const firstOpen = first.windows[0]?.displayOpen ?? '12:00 PM';
  const lastClose = first.windows[first.windows.length - 1]?.displayClose ?? '11:30 PM';
  return `${first.shortName} – ${last.shortName} · ${firstOpen} – ${lastClose}`;
}
