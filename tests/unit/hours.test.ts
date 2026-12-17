import { describe, expect, it } from 'vitest';
import { DEFAULT_RESTAURANT_CONFIG } from '../../src/config/restaurantConfig';
import {
  findNextValidDate,
  formatOpeningHoursGroups,
  getAvailableSlotsForDate,
  getZonedNow,
} from '../../src/utils/hours';

describe('opening hours & reservation IST slots', () => {
  const schedule = DEFAULT_RESTAURANT_CONFIG.openingHoursSchedule;

  it('resolves IST date and weekday via Asia/Kolkata Intl formatter', () => {
    // 2026-06-15 19:00:00 UTC => 2026-06-16 00:30:00 IST (Tuesday)
    const utcMoment = new Date('2026-06-15T19:00:00.000Z');
    const ist = getZonedNow(utcMoment, 'Asia/Kolkata');
    expect(ist.isoDate).toBe('2026-06-16');
    expect(ist.weekdayIndex).toBe(2);
    expect(ist.minutesSinceMidnight).toBe(30);
  });

  it('returns empty slots on closed Mondays and skips Mondays for default date', () => {
    // Monday morning in IST: 2026-06-15 10:00 AM IST => 04:30 UTC
    const mondayMorning = new Date('2026-06-15T04:30:00.000Z');
    expect(
      getAvailableSlotsForDate('2026-06-15', schedule, 120, mondayMorning, 'Asia/Kolkata')
    ).toEqual([]);

    const nextDate = findNextValidDate(schedule, 120, 60, mondayMorning, 'Asia/Kolkata');
    expect(nextDate).toBe('2026-06-16'); // Tuesday
  });

  it('filters out today slots within minLeadMinutes and selects tomorrow after last slot passes', () => {
    // Tuesday 2026-06-16 18:15 IST => 12:45 UTC (19:00 is <120m away, 20:00 is <120m away, 21:15 IS valid)
    const tuesdayEvening = new Date('2026-06-16T12:45:00.000Z');
    const slots = getAvailableSlotsForDate(
      '2026-06-16',
      schedule,
      120,
      tuesdayEvening,
      'Asia/Kolkata'
    );
    expect(slots.map((s) => s.time24)).toEqual(['21:15', '22:00']);

    // Tuesday 2026-06-16 20:30 IST => 15:00 UTC (all Tuesday slots < 120m away -> rolls to Wednesday)
    const tuesdayLate = new Date('2026-06-16T15:00:00.000Z');
    expect(findNextValidDate(schedule, 120, 60, tuesdayLate, 'Asia/Kolkata')).toBe(
      '2026-06-17'
    );
  });

  it('returns weekend hours on Saturday/Sunday and groups weekday schedules consistently', () => {
    const tuesdayMorning = new Date('2026-06-16T04:00:00.000Z');
    const saturdaySlots = getAvailableSlotsForDate(
      '2026-06-20',
      schedule,
      120,
      tuesdayMorning,
      'Asia/Kolkata'
    );
    expect(saturdaySlots.some((s) => s.time24 === '18:45')).toBe(true);

    const groups = formatOpeningHoursGroups(schedule);
    expect(groups).toHaveLength(3);
    expect(groups[0]?.days).toBe('Tuesday – Friday');
    expect(groups[1]?.days).toBe('Saturday – Sunday');
    expect(groups[2]?.days).toBe('Monday');
  });
});
