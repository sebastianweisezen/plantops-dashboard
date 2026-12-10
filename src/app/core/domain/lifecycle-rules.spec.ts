import {
  daysSinceVerified,
  isLifecycleAlert,
  isStale,
  lifecycleAlerts,
  lifecycleBreakdown,
  STALE_AFTER_DAYS,
  staleComponents,
} from './lifecycle-rules';
import { makeComponent } from './test-data';

const TODAY = '2026-12-08';

describe('lifecycle alerts', () => {
  it('flags every status except active', () => {
    expect(isLifecycleAlert(makeComponent({ lifecycleStatus: 'active' }))).toBe(false);
    expect(isLifecycleAlert(makeComponent({ lifecycleStatus: 'nrnd' }))).toBe(true);
    expect(isLifecycleAlert(makeComponent({ lifecycleStatus: 'end-of-life' }))).toBe(true);
    expect(isLifecycleAlert(makeComponent({ lifecycleStatus: 'discontinued' }))).toBe(true);
  });

  it('uses the stored status and ignores dates', () => {
    // An end-of-life date in the past does not turn an active component into an alert.
    const component = makeComponent({ lifecycleStatus: 'active', eolDate: '2020-01-01' });
    expect(isLifecycleAlert(component)).toBe(false);
  });

  it('lists only non-active components, most urgent first, keeping input order within a status', () => {
    const components = [
      makeComponent({ id: 'a', lifecycleStatus: 'discontinued' }),
      makeComponent({ id: 'b', lifecycleStatus: 'active' }),
      makeComponent({ id: 'c', lifecycleStatus: 'nrnd' }),
      makeComponent({ id: 'd', lifecycleStatus: 'end-of-life' }),
      makeComponent({ id: 'e', lifecycleStatus: 'nrnd' }),
      makeComponent({ id: 'f', lifecycleStatus: 'end-of-life' }),
    ];
    expect(lifecycleAlerts(components).map((component) => component.id)).toEqual([
      'd',
      'f',
      'c',
      'e',
      'a',
    ]);
  });

  it('does not modify the input array', () => {
    const components = [
      makeComponent({ id: 'a', lifecycleStatus: 'nrnd' }),
      makeComponent({ id: 'b', lifecycleStatus: 'end-of-life' }),
    ];
    lifecycleAlerts(components);
    expect(components.map((component) => component.id)).toEqual(['a', 'b']);
  });

  it('returns an empty list when nothing is flagged or there are no components', () => {
    expect(lifecycleAlerts([])).toEqual([]);
    expect(lifecycleAlerts([makeComponent()])).toEqual([]);
  });
});

describe('lifecycleBreakdown', () => {
  it('counts alerts per status and always includes all three keys', () => {
    expect(lifecycleBreakdown([])).toEqual({ 'end-of-life': 0, nrnd: 0, discontinued: 0 });
    expect(
      lifecycleBreakdown([
        makeComponent({ lifecycleStatus: 'nrnd' }),
        makeComponent({ lifecycleStatus: 'nrnd' }),
        makeComponent({ lifecycleStatus: 'discontinued' }),
        makeComponent({ lifecycleStatus: 'active' }),
      ]),
    ).toEqual({ 'end-of-life': 0, nrnd: 2, discontinued: 1 });
  });
});

describe('isStale', () => {
  it('uses a threshold of 90 days', () => {
    expect(STALE_AFTER_DAYS).toBe(90);
  });

  it.each([
    ['verified today', '2026-12-08', 0, false],
    ['89 days ago', '2026-09-10', 89, false],
    ['exactly 90 days ago (boundary: NOT stale)', '2026-09-09', 90, false],
    ['91 days ago (stale)', '2026-09-08', 91, true],
    ['a year ago', '2025-12-08', 365, true],
  ])('%s', (_label, lastVerifiedAt, expectedDays, expectedStale) => {
    const component = makeComponent({ lastVerifiedAt });
    expect(daysSinceVerified(component, TODAY)).toBe(expectedDays);
    expect(isStale(component, TODAY)).toBe(expectedStale);
  });

  it('is not stale when verified in the future', () => {
    expect(isStale(makeComponent({ lastVerifiedAt: '2027-01-01' }), TODAY)).toBe(false);
  });

  it('depends on the injected today, not on the real clock', () => {
    const component = makeComponent({ lastVerifiedAt: '2026-09-09' });
    expect(isStale(component, '2026-12-08')).toBe(false);
    expect(isStale(component, '2026-12-09')).toBe(true);
  });

  it('works for any status, not only for alerts', () => {
    expect(
      isStale(makeComponent({ lifecycleStatus: 'active', lastVerifiedAt: '2026-01-01' }), TODAY),
    ).toBe(true);
  });
});

describe('staleComponents', () => {
  it('returns only components verified more than 90 days ago', () => {
    const components = [
      makeComponent({ id: 'fresh', lastVerifiedAt: '2026-12-01' }),
      makeComponent({ id: 'boundary', lastVerifiedAt: '2026-09-09' }),
      makeComponent({ id: 'stale', lastVerifiedAt: '2026-09-08' }),
    ];
    expect(staleComponents(components, TODAY).map((component) => component.id)).toEqual(['stale']);
  });
});
