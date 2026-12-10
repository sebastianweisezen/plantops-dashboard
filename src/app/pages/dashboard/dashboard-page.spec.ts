import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { APP_TODAY } from '../../core/app-today.token';
import { makeAsset, makeComponent } from '../../core/domain/test-data';
import { Asset, Component } from '../../core/models/plantops.models';
import { DashboardPage } from './dashboard-page';

const URLS = [
  'mock-api/components.json',
  'mock-api/assets.json',
  'mock-api/replacement-candidates.json',
];

// Deliberately different from the demo data, so any hard-coded number would show up as a failure.
const components: Component[] = [
  makeComponent({
    id: 'c1',
    name: 'Alpha Drive',
    lifecycleStatus: 'discontinued',
    lastVerifiedAt: '2026-01-10',
  }),
  makeComponent({
    id: 'c2',
    name: 'Beta Sensor',
    lifecycleStatus: 'end-of-life',
    lastVerifiedAt: '2026-12-01',
  }),
  makeComponent({
    id: 'c3',
    name: 'Gamma Relay',
    lifecycleStatus: 'nrnd',
    lastVerifiedAt: '2026-12-02',
  }),
  makeComponent({
    id: 'c4',
    name: 'Delta Valve',
    lifecycleStatus: 'active',
    lastVerifiedAt: '2026-09-09',
  }),
  makeComponent({
    id: 'c5',
    name: 'Epsilon Pump',
    lifecycleStatus: 'active',
    lastVerifiedAt: '2026-12-05',
  }),
];
const assets: Asset[] = [
  makeAsset({ id: 'a1', facility: 'North', status: 'critical', componentIds: ['c1', 'c2'] }),
  makeAsset({ id: 'a2', facility: 'South', status: 'operational', componentIds: ['c2'] }),
  makeAsset({ id: 'a3', facility: 'South', status: 'operational', componentIds: ['c4'] }),
];

describe('DashboardPage', () => {
  let fixture: ComponentFixture<DashboardPage>;
  let http: HttpTestingController;
  let host: HTMLElement;

  function setup(today?: string): void {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        ...(today ? [{ provide: APP_TODAY, useValue: today }] : []),
      ],
    });
    fixture = TestBed.createComponent(DashboardPage);
    http = TestBed.inject(HttpTestingController);
    host = fixture.nativeElement as HTMLElement;
  }

  async function respond(c: Component[], a: Asset[]): Promise<void> {
    http.expectOne(URLS[0]).flush(c);
    http.expectOne(URLS[1]).flush(a);
    http.expectOne(URLS[2]).flush([]);
    await fixture.whenStable();
  }

  const kpi = (label: string): string => {
    const card = Array.from(host.querySelectorAll('app-kpi-card')).find((element) =>
      element.querySelector('.kpi__label')?.textContent?.includes(label),
    );
    return card?.querySelector('.kpi__value')?.textContent ?? 'missing';
  };

  afterEach(() => http.verify());

  it('requests the data and shows a loading status while waiting', async () => {
    setup();
    await fixture.whenStable();
    expect(host.querySelector('[role="status"]')?.textContent).toContain('Loading dashboard data');
    expect(host.querySelector('app-kpi-card')).toBeNull();
    await respond([], []);
  });

  it('shows four KPI cards whose numbers are derived from the data', async () => {
    setup();
    await fixture.whenStable();
    await respond(components, assets);
    expect(host.querySelectorAll('app-kpi-card')).toHaveLength(4);
    expect(kpi('Assets monitored')).toBe('3');
    expect(kpi('Components tracked')).toBe('5');
    expect(kpi('Lifecycle alerts')).toBe('3');
    // c1 is verified long ago; c4 is exactly 90 days before 2026-12-08 and therefore not stale.
    expect(kpi('Not verified in 90+ days')).toBe('1');
    expect(host.textContent).toContain('Across 2 facilities');
    expect(host.textContent).toContain('1 End of Life · 1 NRND · 1 Discontinued');
  });

  it('uses the injected APP_TODAY for the 90-day rule', async () => {
    setup('2026-12-09');
    await fixture.whenStable();
    await respond(components, assets);
    // One day later, c4 (verified 2026-09-09) is 91 days old and stale as well.
    expect(kpi('Not verified in 90+ days')).toBe('2');
    expect(host.textContent).toContain('Demo data as of 2026-12-09');
  });

  it('draws the donut from the asset statuses and lists them as text', async () => {
    setup();
    await fixture.whenStable();
    await respond(components, assets);
    expect(host.querySelector('.donut__total')?.textContent).toBe('3');
    const legend = Array.from(host.querySelectorAll('.legend__row')).map((row) =>
      row.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(legend).toEqual([
      'Operational 2 (66.7%)',
      'Needs attention 0 (0.0%)',
      'Critical 1 (33.3%)',
    ]);
  });

  it('lists non-active components most urgent first, each linking to its detail page', async () => {
    setup();
    await fixture.whenStable();
    await respond(components, assets);
    const names = Array.from(host.querySelectorAll('.alert__name')).map((link) =>
      link.textContent?.trim(),
    );
    expect(names).toEqual(['Beta Sensor', 'Gamma Relay', 'Alpha Drive']);
    const hrefs = Array.from(host.querySelectorAll('.alert__name')).map((link) =>
      link.getAttribute('href'),
    );
    expect(hrefs).toEqual(['/components/c2', '/components/c3', '/components/c1']);
  });

  it('states how many assets are affected and flags stale verification in words', async () => {
    setup();
    await fixture.whenStable();
    await respond(components, assets);
    const alerts = Array.from(host.querySelectorAll('.alert')).map((item) =>
      item.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(alerts[0]).toContain('End of Life');
    expect(alerts[0]).toContain('Affects 2 assets');
    expect(alerts[1]).toContain('NRND');
    expect(alerts[1]).toContain('Affects 0 assets');
    expect(alerts[2]).toContain('Discontinued');
    expect(alerts[2]).toContain('Affects 1 asset');
    expect(alerts[2]).toContain('Not verified in 90+ days');
    expect(alerts[0]).not.toContain('Not verified in 90+ days');
  });

  it('shows a friendly message when there are no alerts', async () => {
    setup();
    await fixture.whenStable();
    await respond([components[3], components[4]], assets);
    expect(host.querySelector('.alerts')).toBeNull();
    expect(host.textContent).toContain('No lifecycle alerts');
    expect(kpi('Lifecycle alerts')).toBe('0');
  });

  it('shows an empty state when the data contains nothing', async () => {
    setup();
    await fixture.whenStable();
    await respond([], []);
    expect(host.textContent).toContain('No data to show');
    expect(host.querySelector('app-kpi-card')).toBeNull();
  });

  it('shows an error with a retry button, and recovers when the retry succeeds', async () => {
    setup();
    await fixture.whenStable();
    http.expectOne(URLS[0]).flush('Server error', { status: 500, statusText: 'Server Error' });
    http.match(() => true);
    await fixture.whenStable();
    const alert = host.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.textContent).toContain('could not be loaded');
    expect(host.querySelector('app-kpi-card')).toBeNull();

    (alert.querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(host.querySelector('[role="status"]')).not.toBeNull();
    await respond(components, assets);
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(kpi('Assets monitored')).toBe('3');
  });
});
