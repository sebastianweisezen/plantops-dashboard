import { TestBed } from '@angular/core/testing';

import { APP_TODAY, DEMO_TODAY } from './app-today.token';
import { parseIsoDate } from './domain/dates';

describe('APP_TODAY', () => {
  it('defaults to the fixed demo date 2026-12-08', () => {
    expect(TestBed.inject(APP_TODAY)).toBe('2026-12-08');
    expect(DEMO_TODAY).toBe('2026-12-08');
    expect(() => parseIsoDate(DEMO_TODAY)).not.toThrow();
  });

  it('can be replaced, for example to bind it to a different date in a test', () => {
    TestBed.configureTestingModule({ providers: [{ provide: APP_TODAY, useValue: '2027-01-15' }] });
    expect(TestBed.inject(APP_TODAY)).toBe('2027-01-15');
  });
});
