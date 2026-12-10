import { InjectionToken } from '@angular/core';

import { IsoDate } from './models/plantops.models';

/** The fixed demo date. Business rules must use `APP_TODAY`, never `new Date()`, so data and tests stay deterministic. */
export const DEMO_TODAY: IsoDate = '2026-12-08';

/**
 * "Today" for date-dependent rules (for example `isStale`). Defaults to the fixed demo date; the app could later bind it
 * to the real clock by providing a different value. Comparable to an injected `IClock` in C#.
 */
export const APP_TODAY = new InjectionToken<IsoDate>('APP_TODAY', {
  providedIn: 'root',
  factory: () => DEMO_TODAY,
});
