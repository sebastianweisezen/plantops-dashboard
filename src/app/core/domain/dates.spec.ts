import { daysBetween, parseIsoDate } from './dates';

describe('parseIsoDate', () => {
  it('parses a valid date to UTC midnight', () => {
    expect(parseIsoDate('2026-12-08')).toBe(Date.UTC(2026, 11, 8));
  });

  it.each([
    '2026-13-01',
    '2026-02-30',
    '2026-00-10',
    '2026-12-32',
    '2026-1-1',
    '08.12.2026',
    '',
    '2026-12-08T10:00:00Z',
  ])('rejects %j', (value) => {
    expect(() => parseIsoDate(value)).toThrow(/Invalid ISO date/);
  });

  it('accepts 29 February in a leap year only', () => {
    expect(() => parseIsoDate('2028-02-29')).not.toThrow();
    expect(() => parseIsoDate('2026-02-29')).toThrow();
  });
});

describe('daysBetween', () => {
  it('is 0 for the same day', () => {
    expect(daysBetween('2026-12-08', '2026-12-08')).toBe(0);
  });

  it('counts whole days forwards and backwards', () => {
    expect(daysBetween('2026-12-01', '2026-12-08')).toBe(7);
    expect(daysBetween('2026-12-08', '2026-12-01')).toBe(-7);
  });

  it('counts across month and year boundaries and leap days', () => {
    expect(daysBetween('2026-09-09', '2026-12-08')).toBe(90);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
  });

  it('is not affected by daylight saving changes', () => {
    // Local clocks change on 2026-03-29 (Europe) and 2026-11-01 (US); UTC arithmetic must still give whole days.
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-31', '2026-11-02')).toBe(2);
  });
});
